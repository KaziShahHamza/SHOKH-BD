# SHOKH — Batch-by-Batch Commit & Execution Plan

> **Why Batches?** Instead of building an entire milestone (7–9 commits) in one huge pass, each milestone branch is broken into **short, focused batches (1–2 commits each)**. This keeps diffs small, reviews fast, and token usage low.

## Execution Rules
1. **One Active Branch Per Milestone:** Stay on the milestone branch (`feat/*` or `chore/*`) across all its batches; never commit directly to `main`.
2. **Per-Batch Check (Fast & Local):** After each batch, run only `tsc --noEmit` / `eslint` (and relevant unit tests if applicable), then commit with the planned Conventional Commit message.
3. **End-of-Milestone PR Gate (Once Per Branch):** After the final batch of a milestone, run `.agents/skills/pr-checklist/SKILL.md` on `git diff main...HEAD` (`security-audit` #1 → full tests → `chrome-e2e-qa` → `code-review`), **push the branch and open the PR to `main`**, then stop for the user to merge manually. After merge, tag (if milestone has a tag) and delete the branch.

---

## Phase 1: MVP Build

### Milestone 1.1 — Monorepo Bootstrap
**Branch:** `feat/monorepo-setup` | **PR:** #1 | **Tag:** —

- [x] **Batch 1.1.A — Workspaces & Shared Package**
  - **Commit:** `chore: initialize monorepo workspaces and packages/shared`
  - **Scope:** Root `package.json` workspaces, base `tsconfig.json`, ESLint/Prettier, and `packages/shared` (domain types, constants, BD 8 Divisions / 64 Districts, Zod schemas).
  - **Verify:** `packages/shared` builds & typechecks cleanly.
- [x] **Batch 1.1.B — Web & API Skeletons**
  - **Commit:** `feat: scaffold apps/web with design tokens and apps/api express skeleton`
  - **Scope:** `apps/web` (Next.js App Router + Tailwind synced 1:1 to `design/tokens.json` + Framer Motion), `apps/api` (Express + TypeScript + Helmet + CORS + `/api/health` + Vercel adapter).
  - **Verify:** Both `apps/web` and `apps/api` build/typecheck + `/api/health` returns `200 OK` → **Run PR #1 Gate & Merge**.

---

### Milestone 1.2 — Backend Core & Email Notifications
**Branch:** `feat/api-core` | **PR:** #2 | **Tag:** `v0.3.0-api`

- [x] **Batch 1.2.A — MongoDB Connection & Repository Interfaces**
  - **Commit:** `feat(api): add MongoDB Atlas connection, schemas, and repository interfaces`
  - **Scope:** Mongoose models (`users`, `products`, `product_variants`, `orders`, `stock_movements`, `store_settings`) + `IUserRepository`, `IProductRepository`, `IOrderRepository`, `IAnalyticsRepository` + Mongo implementations (opaque `string` IDs).
- [x] **Batch 1.2.B — Auth, RBAC & Security Middleware**
  - **Commit:** `feat(api): implement JWT cookie auth, Google OAuth, password reset, and RBAC`
  - **Scope:** `bcrypt` (cost 12), `HTTP-only`/`SameSite=Lax` access & refresh cookies, Google OAuth 2.0, SHA-256 30m reset token, `requireAuth` / `requireAdmin`, rate limiting on `/auth/*`.
- [x] **Batch 1.2.C — Catalog, Variants & Media Validation**
  - **Commit:** `feat(api): add product/variant CRUD, stock movements, and Cloudinary/YouTube media validation`
  - **Scope:** Product/variant endpoints, slug/filter/search/pagination, Cloudinary signed upload signature, external HTTPS image & YouTube `videoId` validation.
- [x] **Batch 1.2.D — COD Orders & Atomic Stock**
  - **Commit:** `feat(api): implement guest/user COD checkout with server-side shipping and atomic stock`
  - **Scope:** Order creation (server-side price + Dhaka/Outside-Dhaka shipping + free-shipping threshold), atomic stock deduction (`stock >= qty`), status pipeline + stock restoration on `Cancelled`/`Returned`, rate limit on `/orders`.
- [x] **Batch 1.2.E — Transactional Email Service (Customer & Admin)**
  - **Commit:** `feat(api): add non-blocking IEmailProvider for customer order confirmation and admin alerts`
  - **Scope:** `IEmailProvider` (Gmail SMTP / Resend), async non-blocking dispatch for `order-confirmation-customer`, `new-order-alert-admin` (`ADMIN_ORDER_EMAIL`), `order-status-update`, and `password-reset`.
- [x] **Batch 1.2.F — Admin Analytics, Settings & API Security Tests**
  - **Commit 1:** `feat(api): add admin analytics, customer COD risk flag, and store settings endpoints`
  - **Commit 2:** `test(api): add auth, RBAC, IDOR, price-tampering, NoSQLi, and atomic stock tests`
  - **Verify:** Full API & security test suite passes → **Run PR #2 Gate (`security-audit` #1) & Merge + Tag `v0.3.0-api`**.

---

### Milestone 1.3 — Storefront UI
**Branch:** `feat/storefront` | **PR:** #3 | **Tag:** `v0.5.0-storefront`

- [x] **Batch 1.3.A — Global Shell, Theme & Cart Drawer**
  - **Commit:** `feat(web): add Minimal Luxe layout shell, navbar, footer, and cart drawer`
  - **Scope:** Announcement bar, Navbar (`Watches`, `Glasses`, `T-Shirts`, `Gifts`), Account dropdown, Footer, slide-over Cart Drawer (`localStorage` + API sync), API client.
- [x] **Batch 1.3.B — Home & Shop/Category Pages**
  - **Commit:** `feat(web): implement Home page and Shop/Category catalog with filters`
  - **Scope:** Hero, category highlights, featured products, `/shop` & `/category/[slug]` filters (category, price, in-stock, sort) matching Desktop `1440px` & Mobile `390px` SVGs.
- [x] **Batch 1.3.C — Product Detail Page (PDP)**
  - **Commit:** `feat(web): build PDP with bottom thumbs, color-slide gallery, zoom modal, and specs tabs`
  - **Scope:** `/product/[slug]` with thumbnails below main image, color-swatch-to-image sliding, Image Lightbox & Zoom Modal (`03c`), YouTube lite-embed facade, and StarTech-style Specifications/Description tabs.
- [x] **Batch 1.3.D — Checkout & Order Tracking**
  - **Commit:** `feat(web): implement guest/user COD checkout and order tracking timeline`
  - **Scope:** `/checkout` (cascading Division → District, BD phone `01XXXXXXXXX`, live Dhaka/Outside-Dhaka fee), `/order/[orderNumber]` visual timeline, `/track-order` guest lookup.
- [x] **Batch 1.3.E — Auth & Account Pages**
  - **Commit:** `feat(web): add login, signup, forgot/reset password, and customer account pages`
  - **Scope:** `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/account/orders`, `/account/addresses`, `/account/profile` (plus `/cart` full-page bag view).
- [x] **Batch 1.3.F — Minimal Luxe Motion & Hero Auto-Slide**
  - **Commit:** `feat(web): add Framer Motion page/grid transitions and smooth hero auto-slide`
  - **Scope:** Fix HeroSlider auto-advance & animated progress bar, add `AnimatePresence` slide transitions, subtle `150ms–250ms` section reveals, staggered product grids, and micro-interactions.
- [x] **Batch 1.3.G — Demo Seed Data & Chrome E2E**
  - **Commit 1:** `chore(api): add idempotent seed script for demo products, admin, and orders`
  - **Commit 2:** `test(e2e): verify storefront, PDP, checkout, and auth flows in Chrome (1440px & 390px)`
  - **Verify:** **Run PR #3 Gate (`security-audit` + `chrome-e2e-qa` + `code-review`) & Merge + Tag `v0.5.0-storefront`**.

---

### Milestone 1.4 — Admin Panel UI
**Branch:** `feat/admin-panel` | **PR:** #4 | **Tag:** `v0.7.0-admin`

- [x] **Batch 1.4.A — Protected Admin Shell & Dashboard**
  - **Commit:** `feat(admin): add protected admin layout, KPI cards, charts, and low-stock alerts`
  - **Scope:** `ADMIN` route guard, collapsible sidebar (desktop) / drawer (mobile), date-range filter, KPIs, revenue/sales trend, COD cash flow, top 5 products, low-stock quick restock.
- [ ] **Batch 1.4.B — Product, Variant & Media Manager**
  - **Commit:** `feat(admin): build product/variant CRUD with Cloudinary upload and YouTube URL manager`
  - **Scope:** `/admin/products` table, Create/Edit form, drag-and-drop Cloudinary + external URL + YouTube URL preview, variant/SKU builder, specs builder.
- [ ] **Batch 1.4.C — Order Manager, Customers & Settings + Chrome E2E**
  - **Commit 1:** `feat(admin): add order pipeline, printable COD slip, customer risk flag, and settings`
  - **Commit 2:** `test(e2e): verify admin RBAC, product CRUD, and order status transitions in Chrome`
  - **Verify:** **Run PR #4 Gate (`security-audit` + `chrome-e2e-qa` + `code-review`) & Merge + Tag `v0.7.0-admin`**.

---

### Milestone 1.5 — QA, Testing & Launch
**Branch:** `chore/launch-mvp` | **PR:** #5 | **Tag:** `v1.0.0-mvp`

- [ ] **Batch 1.5.A — Full E2E, Security & Launch Config**
  - **Commit 1:** `test: add full-stack E2E, concurrency, and security regression suite`
  - **Commit 2:** `chore: configure Vercel deployments, Hostinger DNS notes, and release docs`
  - **Verify:** **Run PR #5 Gate (Full `security-audit` + `chrome-e2e-qa` + `code-review`) & Merge + Tag `v1.0.0-mvp`**.

---

## Phase 2: Growth & Expansion (Post-MVP)

- **Milestone 2.1 (`feat/payments` → PR #6 → `v1.1.0-payments`):**
  - Batch 2.1.A: `feat(api): implement IPaymentProvider for bKash, Nagad, and SSLCommerz with webhook verification`
  - Batch 2.1.B: `feat(web): add checkout payment selector and test payment security flows`
- **Milestone 2.2 (`feat/couriers` → PR #7 → `v1.2.0-couriers`):**
  - Batch 2.2.A: `feat(api): implement ICourierProvider for Steadfast, Pathao, and RedX`
  - Batch 2.2.B: `feat(admin): add 1-click parcel booking, live tracking, and webhook tests`
- **Milestone 2.3 (`feat/growth-features` → PR #8 → `v2.0.0-growth`):**
  - Batch 2.3.A: `feat: add discount coupons, wishlist, and product reviews`
  - Batch 2.3.B: `feat: add Bangla language toggle and BD SMS order alerts`
  - Batch 2.3.C *(optional)*: `refactor(api): swap Mongo repositories for PostgreSQL/Supabase repositories`
