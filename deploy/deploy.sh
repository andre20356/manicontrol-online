#!/bin/bash
# ============================================================
# ManiControl — Script de deploy / atualização
# Rode este script dentro da VPS a partir de $APP_DIR
# Uso: bash deploy/deploy.sh
# ============================================================
set -e

APP_DIR="/var/www/manicontrol"
cd "$APP_DIR"

# ── Carregar variáveis de ambiente ────────────────────────────
if [ ! -f "$APP_DIR/.env" ]; then
  echo "ERRO: arquivo $APP_DIR/.env não encontrado."
  echo "  Copie deploy/.env.example para .env e preencha os valores."
  exit 1
fi
set -a; . "$APP_DIR/.env"; set +a

# ── Verificação rápida das variáveis críticas ─────────────────
for VAR in DATABASE_URL SESSION_SECRET; do
  if [ -z "${!VAR}" ]; then
    echo "ERRO: variável $VAR não definida no .env"
    exit 1
  fi
done

echo "[1/6] Puxando últimas alterações do repositório..."
git pull origin main

echo "[2/6] Instalando todas as dependências (incluindo devDeps para build)..."
npm ci

echo "[3/6] Gerando build de produção..."
npm run build

echo "[4/6] Aplicando migrations do banco (DATABASE_URL carregado do .env)..."
npm run db:push

echo "[5/6] Removendo devDependencies (reduz footprint em produção)..."
npm prune --omit=dev

echo "[6/6] Reiniciando aplicação via PM2..."
pm2 reload manicontrol --update-env

echo ""
echo "✔ Deploy concluído! App rodando em https://manicontrol.online"
pm2 status manicontrol
