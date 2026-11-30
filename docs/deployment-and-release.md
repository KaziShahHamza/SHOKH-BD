# SHOKH — Vercel Deployment, Hostinger DNS & MVP Release Guide

> Step-by-step production deployment checklist for **SHOKH (`v1.0.0-mvp`)** across Vercel, MongoDB Atlas, Cloudinary, Email (Gmail SMTP / Resend), and Hostinger DNS.

---

## 1. MongoDB Atlas Setup (Free M0 Tier)
1. Create a free **M0 Replica Set** cluster on MongoDB Atlas (transactions for atomic COD stock deduction require a replica set, which Atlas provides out of the box).
2. Create a database user (`shokh_prod`) and whitelist Vercel's network access (`0.0.0.0/0` with strong credentials).
3. Copy the SRV connection string (`mongodb+srv://...`) and set `MONGODB_DB_NAME=shokh`.
4. Seed initial catalog & admin user once from your local machine using the Atlas URI:
   ```bash
   npm run seed --workspace=@shokh/api
   ```
   > **Security:** Immediately sign in as `admin@shokh.bd` and change the default password via `/forgot-password` in production.

---

## 2. Vercel Deployment (2 Monorepo Projects)

### Project A — Express API (`apps/api`)
- **Root Directory:** `apps/api`
- **Install Command:** `npm install` (at monorepo root)
- **Vercel Config:** Uses [apps/api/vercel.json](../apps/api/vercel.json) routing all requests to [apps/api/api/index.ts](../apps/api/api/index.ts).
- **Required Environment Variables:**
  - `NODE_ENV=production`
  - `WEB_ORIGIN=https://shokh.bd` *(or `https://shokh-web.vercel.app` before custom domain)*
  - `GOOGLE_CLIENT_ID=<optional-google-oauth-client-id>`
  - `MONGODB_URI=mongodb+srv://...`
  - `MONGODB_DB_NAME=shokh`
  - `JWT_ACCESS_SECRET=<64-char random hex>`
  - `JWT_REFRESH_SECRET=<64-char random hex>`
  - `JWT_ACCESS_TTL=15m`
  - `JWT_REFRESH_DAYS=14`
  - `CLOUDINARY_CLOUD_NAME=...`
  - `CLOUDINARY_API_KEY=...`
  - `CLOUDINARY_API_SECRET=...`
  - `EMAIL_PROVIDER=smtp` *(or `resend`)*
  - `EMAIL_FROM="SHOKH <orders@shokh.bd>"`
  - `ADMIN_ORDER_EMAIL=orders@shokh.bd`
  - `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER=...`, `SMTP_PASS=...` *(or `RESEND_API_KEY=...`)*

### Project B — Next.js Storefront & Admin (`apps/web`)
- **Root Directory:** `apps/web`
- **Framework Preset:** `Next.js`
- **Required Environment Variables:**
  - `NEXT_PUBLIC_API_URL=https://api.shokh.bd/api` *(or `https://shokh-api.vercel.app/api` before custom domain; must end in `/api`)*
  - `NEXT_PUBLIC_GOOGLE_CLIENT_ID=<optional-same-google-oauth-client-id>`

---

## 3. Hostinger DNS Configuration
In Hostinger hPanel → **Domains → DNS / Nameservers**:
- **Root domain (`shokh.bd`):** `A` record `@` → `76.76.21.21`
- **`www` subdomain (`www.shokh.bd`):** `CNAME` record `www` → `cname.vercel-dns.com`
- **API subdomain (`api.shokh.bd`):** `CNAME` record `api` → `cname.vercel-dns.com`

> Hosting the storefront on `shokh.bd` and the API on `api.shokh.bd` keeps both on the same root site so `HTTP-only`, `SameSite=Lax` auth cookies work cleanly across browsers.

---

## 4. `v1.0.0-mvp` Smoke Verification
- [ ] `GET https://api.shokh.bd/api/health` returns `200 OK` with `dbConnected: true`
- [ ] Storefront `/`, `/shop`, `/category/*`, `/product/[slug]` load products & Unsplash/Cloudinary images
- [ ] Guest & logged-in COD checkout creates order, deducts stock atomically, and dispatches customer + admin emails
- [ ] `/admin` blocks guests/customers (`401`/`403`) and loads Dashboard, Products, Orders, Customers, and Settings for `ADMIN`
