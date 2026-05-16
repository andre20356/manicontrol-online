# ManiControl - Salon Management SaaS

## Overview
ManiControl is a professional salon management web application designed for nail salons, autonomous manicurists, and small beauty studios. It provides comprehensive management of appointments, clients, services, professionals, payments, and expenses.

## Tech Stack
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui components
- **Backend**: Express.js (Node.js)
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Custom email/password auth (bcryptjs + express-session)
- **Routing**: wouter (client-side)
- **State Management**: TanStack React Query

## Project Structure
```
client/src/
  App.tsx              - Main app with auth-gated routing
  components/
    app-sidebar.tsx    - Navigation sidebar
    theme-provider.tsx - Dark/light mode provider
    theme-toggle.tsx   - Theme toggle button
    ui/                - shadcn/ui base components
  pages/
    landing.tsx        - Public landing page
    booking.tsx        - Public booking page (4-step wizard, no auth required)
    planos.tsx         - Subscription plans & pricing page (Stripe + AbacatePay checkout)
    dashboard.tsx      - Dashboard with stats & charts
    clients.tsx        - Client management (CRUD) + detail view with stats
    services.tsx       - Service management (CRUD)
    professionals.tsx  - Professional management (CRUD) + earnings report
    appointments.tsx   - Appointment scheduling (CRUD) + calendar views + WhatsApp
    finances.tsx       - Payment tracking + profit reports + charts
    expenses.tsx       - Expense tracking
  hooks/
    use-auth.ts        - Authentication hook
  lib/
    queryClient.ts     - API client & React Query setup
    auth-utils.ts      - Auth utility functions

server/
  index.ts             - Express server setup (includes Stripe init & webhook)
  routes.ts            - All API routes (protected by auth) + Stripe routes
  storage.ts           - Database storage layer (IStorage interface)
  db.ts                - Database connection
  stripeClient.ts      - Stripe client & StripeSync singleton
  webhookHandlers.ts   - Stripe webhook processing
  customAuth.ts          - Custom email/password auth (register, login, logout, password reset)
  replit_integrations/auth/ - (Legacy Replit Auth, no longer used)

scripts/
  seed-stripe-products.ts - Seeds 3 subscription plans in Stripe

shared/
  schema.ts            - Drizzle schema & types (clients, services, professionals, appointments, payments, expenses)
  models/auth.ts       - Auth schema (users, sessions)
```

## API Routes
All routes require authentication (isAuthenticated middleware):
- GET/POST /api/clients, PATCH/DELETE /api/clients/:id
- GET /api/clients/:id/stats
- GET/POST /api/services, PATCH/DELETE /api/services/:id
- GET/POST /api/professionals, PATCH/DELETE /api/professionals/:id
- GET/POST /api/appointments, PATCH/DELETE /api/appointments/:id
- GET/POST /api/payments
- GET/POST /api/expenses, DELETE /api/expenses/:id
- GET /api/dashboard
- GET /api/reports
- GET /api/professional-stats

AbacatePay routes (subscription billing only):
- POST /api/abacatepay/checkout (authenticated) — cria checkout PIX/Cartão
- GET /api/abacatepay/subscription (authenticated) — status da assinatura
- POST /api/abacatepay/webhook (public) — webhook de confirmação de pagamento
- Webhook URL produção: https://manicontrol.online/api/abacatepay/webhook
- Webhook ID (AbacatePay): webh_prod_CCmKGsHrKCzsbWCPX0LXnscm
- Eventos configurados: checkout.completed, subscription.completed, subscription.renewed, subscription.cancelled
- SDK: @abacatepay/sdk (v2 API — https://api.abacatepay.com/v2/)
- Produtos criados no AbacatePay: prod_murUkxENZYhehbHXs2ZJR5GU (Pro Mensal), prod_eRHHmJqnsNTmPwLmejdYqTGr (Pro Anual), prod_yCsGafCeAhtdBDkDmeyy4XRJ (Premium Mensal), prod_udBLqP3q5LkYFCRLBBme3mSK (Premium Anual)
- Chave API produção configurada com scopes completos (CHECKOUT, SUBSCRIPTION, CUSTOMER)

Stripe routes:
- GET /api/stripe/publishable-key (public)
- GET /api/stripe/products (public)
- GET /api/stripe/subscription (authenticated)
- POST /api/stripe/checkout (authenticated)
- POST /api/stripe/portal (authenticated)
- POST /api/stripe/webhook (Stripe webhook, raw body)

Auth routes (public):
- POST /api/auth/register (email, password, firstName, lastName)
- POST /api/auth/login (email, password)
- POST /api/auth/logout
- GET /api/auth/user (session-based, returns current user)
- POST /api/auth/forgot-password (email)
- POST /api/auth/reset-password (token, password)

Public routes (no auth):
- GET /api/public/booking/:userId/services
- GET /api/public/booking/:userId/professionals
- GET /api/public/booking/:userId/slots?date=YYYY-MM-DD
- POST /api/public/booking/:userId (with server-side validation)

## Design Tokens
- Primary color: HSL 340 (rose/pink) - feminine, elegant
- Fonts: Inter (sans), Playfair Display (serif), JetBrains Mono (mono)
- Dark mode supported via class toggle

## User Preferences
- Language: Portuguese (Brazilian)
- Multi-tenant: Each user sees only their own data (userId filtering)
