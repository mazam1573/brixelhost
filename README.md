# BrixelHost

Hosting storefront, admin catalog, checkout, client area, billing cron, and provisioning adapters. One Next.js app for Hostinger Business/Cloud Node.js + MySQL.

## Local

1. Copy `.env.example` to `.env` and set `AUTH_SECRET` / `CRON_SECRET`.
2. Start MySQL (`docker compose up -d` or Hostinger remote DB in `DATABASE_URL`).
3. `npm install`
4. `npx prisma db push`
5. `npm run db:seed`
6. `npm run dev`

Admin: `admin@brixelhost.com` / `ChangeMeNow!`  
Demo client: `demo@brixelhost.com` / `DemoPass123!`

## Hostinger

Runs on Hostinger **Business or Cloud** web hosting as a Node.js app, deployed from this GitHub repo (every push to `main` redeploys).

- Framework: Next.js, Node 22, build `npm run build`, start `npm start` (Hostinger injects `PORT`)
- Environment variables (hPanel, Node.js app): `DATABASE_URL` (`mysql://USER:PASS@127.0.0.1:3306/DB`), `AUTH_SECRET`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL`, `SEED_ADMIN_PASSWORD`, plus optional `STRIPE_*`, `SMTP_*`, `AUTH_GOOGLE_*`, `CPANEL_WHM_*`
- Database: `npm run build` runs `scripts/db-setup.mjs`, which does `prisma db push` and seeds only when the database has no users. Set `SKIP_DB_SETUP=1` to turn this off.
- In production the demo client is not created unless `SEED_DEMO_CLIENT=1`.

Cron (hPanel): every 6 hours
`curl -s "https://brixelhost.com/api/cron/dunning?secret=YOUR_CRON_SECRET"`

Stripe webhook: `https://brixelhost.com/api/webhooks/stripe`

cPanel provisioning: set `CPANEL_WHM_HOST`, `CPANEL_WHM_USER`, `CPANEL_WHM_TOKEN`.

## End-to-end test

`BASE_URL=https://brixelhost.com ADMIN_EMAIL=... ADMIN_PASSWORD=... CRON_SECRET=... npm run test:e2e`
(needs Playwright installed; creates one test client and one unpaid order)
