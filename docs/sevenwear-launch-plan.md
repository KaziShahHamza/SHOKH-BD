# SEVEN WEAR — Rebrand & Production Launch Plan (`sevenwear.live`)

> **Goal:** Connect `sevenwear.live` (Name.com DNS → Vercel) first, configure MongoDB Atlas & email alerts (`kazishahhamza01@gmail.com`), then rebrand **SHOKH → SEVEN WEAR** with custom logo & icon, and verify live orders.

---

## Phase 1: Domain & Hosting Setup (Name.com → Vercel)
- [x] **1.1 Vercel Domains:**
  - [x] `apps/web` project: Add `sevenwear.live` and `www.sevenwear.live`.
  - [x] `apps/api` project: Add `api.sevenwear.live`.
- [x] **1.2 Name.com DNS Records:**
  - [x] `A` record for `@` → `216.198.79.1`.
  - [x] `CNAME` record for `www` → Vercel DNS.
  - [x] `CNAME` record for `api` → Vercel DNS.
  - [x] SSL certificates issued in Vercel.

---

## Phase 2: Database, Auth & Email Configuration
- [x] **2.1 MongoDB Atlas (Free Tier):**
  - [x] Confirm `0.0.0.0/0` is whitelisted in **Network Access**.
  - [x] Set `MONGODB_URI` in `apps/api` Vercel Environment Variables.
- [x] **2.2 API Environment Variables (`apps/api` on Vercel):**
  - [x] `NODE_ENV=production`
  - [x] `WEB_ORIGIN=https://sevenwear.live`
  - [x] `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`
  - [x] `ADMIN_ORDER_EMAIL=kazishahhamza01@gmail.com`
  - [x] **Email Provider (Resend with `sevenwear.live`):**
    - [x] Verify `sevenwear.live` in Resend + add SPF/DKIM records in Name.com DNS.
    - [x] Set `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM=SEVEN WEAR <no-reply@sevenwear.live>`.
- [x] **2.3 Web Environment Variables (`apps/web` on Vercel):**
  - [x] `NEXT_PUBLIC_API_URL=https://api.sevenwear.live/api`
  - [x] Update Google OAuth Authorized JavaScript Origins to `https://sevenwear.live` (if using Google Sign-In).
- [x] **2.4 Redeploy:** Redeploy both `apps/api` and `apps/web` on Vercel and verify `https://sevenwear.live` loads.

---

## Phase 3: Rebrand & Assets (Codebase)
- [x] **3.1 Git Branch:** Create a dedicated milestone branch (`feat/rebrand-sevenwear`) from `main`.
- [x] **3.2 Brand Rename (`SHOKH` → `SEVEN WEAR`):**
  - [x] `apps/web`: Navbar wordmark, footer, page `<title>` / metadata, auth pages, checkout & order confirmation copy.
  - [x] `apps/api`: Email templates (`email.templates.ts`), default `EMAIL_FROM` (`SEVEN WEAR <...>`), and display strings.
  - [x] `packages/shared`: Checked (no user-facing brand strings).
- [x] **3.3 Logo & Icon Integration:**
  - [x] Receive logo and icon files from user.
  - [x] Add favicon / app icon (`apps/web/src/app/icon.jpg`) and header logo (`apps/web/public/brand-icon.jpg`, `apps/web/public/brand-logo.png`).
  - [ ] Verify Desktop (`1440px`) and Mobile (`390px`) rendering.

---

## Phase 4: Production Verification
- [ ] **4.1 Admin Login:** Log in at `https://sevenwear.live/admin` and verify Store Settings (`adminOrderEmail`, shipping rates).
- [ ] **4.2 Live Test Order:** Place a test COD order on `https://sevenwear.live/checkout`.
- [ ] **4.3 Email Delivery:** Confirm customer receives order confirmation email and `kazishahhamza01@gmail.com` receives the new-order admin alert.
- [ ] **4.4 PR & Merge:** Push `feat/rebrand-sevenwear`, open PR to `main`, and merge.
