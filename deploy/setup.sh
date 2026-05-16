#!/bin/bash
# ============================================================
# ManiControl — Script de setup inicial para VPS Ubuntu/Debian
# Domínio: manicontrol.online
# Uso: bash deploy/setup.sh   (executar como root)
# ============================================================
set -e

APP_DIR="/var/www/manicontrol"
APP_USER="manicontrol"
DOMAIN="manicontrol.online"
DB_NAME="manicontrol"
DB_USER="manicontrol"

echo "========================================"
echo " ManiControl — Setup VPS"
echo "========================================"

# ── 1. Atualizar sistema ──────────────────────────────────────
echo "[1/9] Atualizando pacotes..."
apt-get update -qq && apt-get upgrade -y -qq

# ── 2. Instalar dependências ──────────────────────────────────
echo "[2/9] Instalando dependências (Nginx, PostgreSQL, Certbot, Node.js)..."
apt-get install -y -qq curl git nginx postgresql postgresql-contrib certbot python3-certbot-nginx

# Node.js 20 LTS via NodeSource
if ! command -v node &>/dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi

# PM2
if ! command -v pm2 &>/dev/null; then
  npm install -g pm2
fi

echo "  Node $(node -v) | npm $(npm -v) | PM2 $(pm2 -v)"

# ── 3. Criar usuário da aplicação ─────────────────────────────
echo "[3/9] Criando usuário do sistema '$APP_USER'..."
if ! id "$APP_USER" &>/dev/null; then
  useradd --system --create-home --shell /bin/bash "$APP_USER"
fi

# ── 4. Configurar PostgreSQL ──────────────────────────────────
echo "[4/9] Configurando banco de dados PostgreSQL..."
systemctl start postgresql

# Usa "su - postgres -c" para não depender do sudo
if ! su - postgres -c "psql -tAc \"SELECT 1 FROM pg_roles WHERE rolname='$DB_USER'\"" | grep -q 1; then
  DB_PASS=$(openssl rand -base64 20 | tr -d '/+=')
  su - postgres -c "psql -c \"CREATE USER $DB_USER WITH PASSWORD '$DB_PASS';\""
  su - postgres -c "psql -c \"CREATE DATABASE $DB_NAME OWNER $DB_USER;\""
  echo ""
  echo "  ✔ Banco criado. Guarde estas credenciais:"
  echo "    DB_USER: $DB_USER"
  echo "    DB_PASS: $DB_PASS"
  echo "    DATABASE_URL: postgresql://$DB_USER:$DB_PASS@localhost:5432/$DB_NAME"
  echo ""
  echo "  Adicione o DATABASE_URL ao arquivo $APP_DIR/.env"
else
  echo "  Usuário '$DB_USER' já existe, pulando criação."
fi

# ── 5. Criar diretório da aplicação ───────────────────────────
echo "[5/9] Preparando diretório da aplicação em $APP_DIR..."
mkdir -p "$APP_DIR"
mkdir -p /var/log/pm2
chown -R "$APP_USER":"$APP_USER" "$APP_DIR"
chown -R "$APP_USER":"$APP_USER" /var/log/pm2

# ── 6. Configurar Nginx (HTTP-only primeiro) ──────────────────
echo "[6/9] Configurando Nginx com HTTP inicial (certbot adicionará HTTPS)..."
rm -f /etc/nginx/sites-enabled/default

cat > "/etc/nginx/sites-available/$DOMAIN" <<NGINX_HTTP
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 120s;
    }
}
NGINX_HTTP

ln -sf "/etc/nginx/sites-available/$DOMAIN" "/etc/nginx/sites-enabled/$DOMAIN"
nginx -t && systemctl reload nginx

# ── 7. SSL com Certbot (modifica o nginx config para HTTPS) ──
echo "[7/9] Obtendo certificado SSL Let's Encrypt..."
if certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" --non-interactive --agree-tos \
    --email "admin@$DOMAIN" --redirect; then
  echo "  ✔ SSL configurado com sucesso."
  # Substituir pelo nginx.conf final com configurações de produção
  cp "$(dirname "$0")/nginx.conf" "/etc/nginx/sites-available/$DOMAIN"
  nginx -t && systemctl reload nginx
  echo "  ✔ Nginx atualizado com config de produção."
else
  echo "  Aviso: certbot falhou. Verifique se o DNS já propaga para este IP."
  echo "  Você pode rodar manualmente depois: certbot --nginx -d $DOMAIN -d www.$DOMAIN"
fi

# ── 8. PM2 startup ───────────────────────────────────────────
echo "[8/9] Configurando PM2 para iniciar no boot..."
env PATH="$PATH:/usr/bin" pm2 startup systemd -u "$APP_USER" --hp "/home/$APP_USER" 2>&1 | grep "^sudo\|^systemctl" | bash || true
systemctl enable "pm2-$APP_USER" 2>/dev/null || true

# ── 9. Próximos passos ────────────────────────────────────────
echo ""
echo "========================================"
echo " Setup concluído! Próximos passos:"
echo "========================================"
echo ""
echo " 1. Crie o arquivo de variáveis de ambiente:"
echo "    cp $APP_DIR/deploy/.env.example $APP_DIR/.env"
echo "    nano $APP_DIR/.env   # preencha todos os valores"
echo ""
echo " 2. Instale dependências e faça o build:"
echo "    cd $APP_DIR"
echo "    npm ci"
echo "    npm run build"
echo "    npm run db:push"
echo "    npm prune --omit=dev"
echo ""
echo " 3. Inicie a aplicação com PM2:"
echo "    pm2 start $APP_DIR/deploy/ecosystem.config.cjs"
echo "    pm2 save"
echo ""
echo " 4. Acesse https://$DOMAIN"
echo ""
