# Deploy ManiControl — manicontrol.online

Guia completo para colocar o ManiControl em produção numa VPS Ubuntu/Debian com domínio próprio.

---

## Pré-requisitos

| Item | Requisito |
|------|-----------|
| VPS | Ubuntu 22.04 LTS (ou Debian 12) — mín. 1 vCPU / 1 GB RAM |
| Domínio | `manicontrol.online` apontando para o IP da VPS (registros A e CNAME `www`) |
| Acesso | SSH como `root` (o script não requer `sudo`) |
| Código | Já clonado em `/var/www/manicontrol` |

---

## 1 — Preparar o DNS

No painel do seu registrador de domínio, crie/atualize:

```
Tipo  Nome   Valor
A     @      <IP_DA_VPS>
A     www    <IP_DA_VPS>
```

Aguarde a propagação (geralmente 5–15 min) antes do passo SSL.

---

## 2 — Setup inicial da VPS (primeira vez)

Conecte-se à VPS e clone o repositório:

```bash
ssh root@<IP_DA_VPS>
git clone https://github.com/SEU_USUARIO/manicontrol.git /var/www/manicontrol
cd /var/www/manicontrol
bash deploy/setup.sh
```

O script instala e configura automaticamente:
- **Node.js 20 LTS** e **PM2**
- **PostgreSQL** — cria banco e usuário, exibe a senha gerada
- **Nginx** — inicia em HTTP primeiro, depois certbot configura HTTPS
- **Certbot / Let's Encrypt** — SSL automático

> **Guarde** o `DATABASE_URL` exibido pelo script — você vai precisar no passo 3.

---

## 3 — Variáveis de ambiente

```bash
cp /var/www/manicontrol/deploy/.env.example /var/www/manicontrol/.env
nano /var/www/manicontrol/.env
```

Preencha **todos** os valores:

```env
NODE_ENV=production
PORT=5000

# PostgreSQL (exibido pelo setup.sh)
DATABASE_URL=postgresql://manicontrol:SENHA@localhost:5432/manicontrol

# Segredo da sessão (gere com: openssl rand -base64 32)
SESSION_SECRET=...

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# AbacatePay
ABACATEPAY_API_KEY=...

# Resend (e-mails de recuperação de senha)
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=noreply@manicontrol.online

# URL pública
APP_URL=https://manicontrol.online
```

---

## 4 — Build e banco de dados

> **Importante:**
> - O build precisa das devDependencies (TypeScript, Vite, esbuild, drizzle-kit).
>   Por isso usamos `npm ci` completo antes de buildar, e removemos depois.
> - `db:push` precisa da variável `DATABASE_URL`. Carregue o `.env` antes de rodar.

```bash
cd /var/www/manicontrol

# Carrega as variáveis de ambiente no shell atual
set -a; . .env; set +a

npm ci                   # instala todas as deps (inclui devDeps)
npm run build            # gera dist/ (frontend + backend)
npm run db:push          # cria/atualiza tabelas no PostgreSQL
npm prune --omit=dev     # remove devDeps após build (economiza disco)
```

---

## 5 — Iniciar a aplicação

```bash
pm2 start /var/www/manicontrol/deploy/ecosystem.config.cjs
pm2 save
```

Verifique:

```bash
pm2 status
pm2 logs manicontrol --lines 50
```

Acesse **https://manicontrol.online** — o app deve estar no ar.

---

## 6 — Deploys futuros (atualizações)

Para cada nova versão, basta rodar na VPS:

```bash
cd /var/www/manicontrol
bash deploy/deploy.sh
```

O script faz: `git pull` → `npm ci` → `npm run build` → `db:push` → `npm prune` → `pm2 reload`.

---

## Estrutura dos arquivos de deploy

```
deploy/
  setup.sh            — Setup completo da VPS (rodar uma vez)
  deploy.sh           — Atualização / re-deploy
  nginx.conf          — Config Nginx final (HTTP→HTTPS + proxy)
  ecosystem.config.cjs — Config PM2
  .env.example        — Template de variáveis de ambiente
```

---

## Webhook Stripe (produção)

Após o deploy, configure o endpoint do webhook no painel Stripe:

```
https://manicontrol.online/api/stripe/webhook
```

Eventos: `checkout.session.completed`, `customer.subscription.*`

## Webhook AbacatePay (produção)

O webhook já está configurado no AbacatePay:

```
https://manicontrol.online/api/abacatepay/webhook
```

---

## Comandos úteis

```bash
# Ver logs em tempo real
pm2 logs manicontrol

# Reiniciar app
pm2 restart manicontrol

# Ver status
pm2 status

# Recarregar Nginx após alterar config
nginx -t && systemctl reload nginx

# Renovar SSL manualmente (auto renovação está ativa)
certbot renew --dry-run
```

---

## Troubleshooting

| Sintoma | Verificação |
|---------|-------------|
| 502 Bad Gateway | `pm2 status` — app está rodando? `pm2 logs manicontrol` |
| Erro de banco | `DATABASE_URL` correto no `.env`? `npm run db:push` rodou com `source .env`? |
| SSL não renova | DNS aponta para a VPS? `certbot renew` manual |
| App não inicia | `pm2 logs manicontrol --err` para ver o erro |
| `npm run build` falha | `npm ci` (completo, sem `--omit=dev`) antes do build |
| E-mail de senha não envia | `RESEND_API_KEY` e `RESEND_FROM_EMAIL` definidos no `.env`? |
| App não sobe no reboot | Verifique `systemctl status pm2-manicontrol`; se falhar, re-execute `pm2 startup` manualmente |
