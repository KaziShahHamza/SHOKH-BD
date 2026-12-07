# SHOKH — Project Plan & Roadmap

## 1. Vision
Build **SHOKH**, a fast, reliable, modern minimalist online store for Bangladesh selling four distinct product categories (**Watches, Glasses, T-Shirts, Gift Products**). Start lean with an MVP optimized for conversion and operational ease (COD + Admin Panel + Stock Management), while keeping the codebase cleanly architected to scale into digital payments, courier APIs, and PostgreSQL/Supabase.

## 2. Target Market & Operational Context
- **Geography:** All 64 districts / 8 divisions of Bangladesh.
- **Currency:** Bangladeshi Taka (`৳` / BDT).
- **Language:** English (MVP).
- **Order Flow:** Guest Checkout + Logged-in Checkout with BD phone validation (`01XXXXXXXXX`) and 2-tier delivery fees (Inside Dhaka vs. Outside Dhaka + configurable free-shipping threshold).
- **Media Bandwidth Strategy:** Cloudinary for optimized WebP/AVIF product photography + YouTube embeds for product showcase videos.

## 3. Phased Delivery Roadmap

### Phase 0: Foundation & UI/UX Design (Completed — Approved)
- [x] **Repo & Governance:** Initialize Git repository with lean branching, PR, tag & cleanup workflow (`docs/git-workflow.md`) and `AGENTS.md`.
- [x] **Architecture & Specs:** Author system architecture, MongoDB schema (Repository Pattern), pages/features spec, and design tokens (`design/tokens.json` — Minimal Luxe `#F8F9FA` / `#1F1F1F` / `#C8A96B`).
- [x] **Design System & Global Chrome:** Design System Sheet, Navbar, Footer, Account Dropdown, Cart Drawer (`00-design-system-*.svg`, `00-global-components.svg`, `00b-navbar-account-dropdown.svg`).
- [x] **All Page Designs (Desktop `1440px` + Mobile `390px`):** Home, Shop/Catalog, Product Detail (bottom thumbs, color-to-image sliding, StarTech-style specs/description, Zoom Modal `03c`), Cart, Checkout, Order Confirmation/Tracking, Auth (Login/Signup/Forgot/Reset), Account, and Admin Panel — merged to `main` & marked `Approved`.

---

### Phase 1: MVP Build (Completed — `v1.0.0-mvp` Deployed on Vercel)
Each milestone uses **one branch at a time**, merged to `main` via PR, then deleted.

#### Milestone 1.1 — Monorepo Bootstrap (`feat/monorepo-setup` → PR → delete branch)
- **Workspace Setup:** Initialize pnpm/npm workspaces (`apps/web`, `apps/api`, `packages/shared`) with strict TypeScript configs, ESLint, and Prettier.
- **Shared Package (`packages/shared`):**
  - Export domain types (`Product`, `ProductVariant`, `Order`, `User`, `StoreSettings`), constants (`CATEGORIES`, `ORDER_STATUSES`), and Bangladesh Divisions/Districts dataset (8 divisions, 64 districts).
  - Export shared Zod validation schemas (checkout, auth, BD phone `01XXXXXXXXX`, product/variant forms).
- **Frontend & Backend Skeletons:**
  - `apps/web`: Next.js App Router + Tailwind CSS synced 1:1 to `design/tokens.json` (Minimal Luxe palette, typography, spacing, radii) + Framer Motion setup.
  - `apps/api`: Express + TypeScript entry point, Helmet, CORS, healthcheck (`/api/health`), and Vercel serverless adapter.

#### Milestone 1.2 — Backend Core & Email Notifications (`feat/api-core` → PR → delete branch → tag `v0.3.0-api`)
- **Database & Repository Layer:**
  - MongoDB Atlas connection (`ap-southeast-1`) and Mongoose schemas (`users`, `products`, `product_variants`, `orders`, `stock_movements`, `store_settings`).
  - Strict **Repository Pattern** (`controllers -> services -> repositories` via TypeScript interfaces `IUserRepository`, `IProductRepository`, `IOrderRepository`, `IAnalyticsRepository`).
- **Authentication & Security:**
  - Custom JWT (`accessToken` 15m + `refreshToken` 7d–30d in `HTTP-only`, `Secure`, `SameSite=Lax` cookies), `bcrypt` hashing (cost 12).
  - Google OAuth 2.0 verification & account linking, `requireAuth` / `requireAdmin` middleware, rate limiting on `/auth/*` and `/orders`.
- **Catalog, Media & Stock:**
  - Product & Variant CRUD, slug generation, category/attribute filtering, search, pagination.
  - Cloudinary signed upload endpoint + external URL & YouTube video URL validation.
  - Atomic stock deduction on order creation and automatic stock restoration on `Cancelled` / `Returned` + `stock_movements` audit log.
- **Orders & Transactional Email Service (`IEmailProvider` via Gmail SMTP / Resend):**
  - Guest & logged-in COD order placement with 2-tier shipping calculation (Inside vs. Outside Dhaka + free-shipping threshold).
  - **Order Confirmation Email to Customer:** Sent automatically upon order placement/confirmation (when customer email is provided), including Order Number, itemized `৳` breakdown, COD payable total, BD delivery address, and `/order/[orderNumber]` tracking link; optional status-update emails on `Confirmed` / `Shipped`.
  - **New Order Alert Email to Admin:** Sent immediately to the configured Admin inbox (`ADMIN_ORDER_EMAIL`) upon order placement/confirmation with customer name, BD phone, delivery zone, items, total `৳`, and direct link to `/admin/orders`.
  - **Forgot Password Email:** 30-minute SHA-256 reset token email.
  - Emails dispatched asynchronously (non-blocking) so SMTP hiccups never fail a valid order.
- **Admin & Analytics APIs:**
  - KPI summaries, revenue/sales trend series, COD cash-flow breakdown, top-selling products, low-stock alerts, customer directory + COD risk flag, and live store settings.

#### Milestone 1.3 — Storefront UI (`feat/storefront` → PR → delete branch)
- **Global Shell & Navigation:** Responsive Navbar (Watches, Glasses, T-Shirts, Gifts), Account dropdown, slide-over Cart Drawer (persisted in `localStorage` + synced on login), Announcement Bar, and Footer.
- **Discovery & Product Pages:**
  - Home Page (`/`): Hero, category highlights, featured products.
  - Shop/Catalog (`/shop`, `/category/[slug]`): Filter sidebar/drawer (category, price range, in-stock), sort, responsive grid.
  - Product Detail (`/product/[slug]`): Bottom thumbnail strip, color-swatch-to-image sliding, Image Lightbox & Zoom Modal (`03c`), YouTube lite-embed facade, and StarTech-style tabbed Specifications & Expanded Description.
- **Checkout, Tracking & Account:**
  - Checkout (`/checkout`): Guest + Logged-in address auto-fill, cascading Division → District dropdowns, BD phone validation, live Dhaka/Outside-Dhaka shipping calculation, COD order submission.
  - Order Confirmation & Tracking (`/order/[orderNumber]`, `/track-order`): Visual status timeline (`Pending → Confirmed → Shipped → Delivered`) and order summary.
  - Auth & Account (`/login`, `/signup`, `/forgot-password`, `/reset-password`, `/account`): Google OAuth button, order history, saved BD addresses, profile settings.
- **SEO & Polish:** Dynamic metadata, OpenGraph tags, subtle `150ms–250ms` transitions, and design-parity check against `design/tokens.json`.

#### Milestone 1.4 — Admin Panel UI (`feat/admin-panel` → PR → delete branch)
- **Protected `/admin` Shell:** Monochrome admin layout with collapsible sidebar (desktop) and drawer (mobile), guarded by `ADMIN` role.
- **Dashboard (`/admin`):** Date-range filter, KPI cards (Income, Sales, Delivered, Cancelled/Returned), Revenue/Sales Trend chart, Order Status breakdown, COD Cash Flow breakdown, Top 5 Best-Selling Products, and Low-Stock Alert table with inline restock.
- **Product & Stock Manager (`/admin/products`):** Searchable/filterable table, Create/Edit Product form, Cloudinary drag-and-drop + direct URL + YouTube URL media manager, variant & SKU builder, stock adjustments, and specs builder.
- **Order Manager (`/admin/orders`):** Status/zone filters, phone/order search, order detail drawer with COD risk warning badge, 1-click printable COD Packing Slip / Invoice (`@media print`), status pipeline controls (`Pending → Confirmed → Shipped → Delivered` / `Cancelled` / `Returned`), and manual courier tracking input.
- **Customers & Settings (`/admin/customers`, `/admin/settings`):** Customer directory with COD risk-flag toggle, plus live configuration for delivery fees, free-shipping threshold, announcement bar, and admin order alert email.

#### Milestone 1.5 — QA, Testing & Production Launch (`chore/launch-mvp` → PR → delete branch → tag `v1.0.0-mvp`)
- **Automated & Manual Verification:**
  - API integration tests (auth, order placement, concurrent atomic stock deduction, stock restoration, admin guards).
  - E2E smoke tests (guest & logged-in checkout, order confirmation email delivery to both customer & admin, forgot-password flow, admin order status transition).
- **Production Deployment:**
  - Deploy `apps/web` and `apps/api` to **Vercel** with production environment variables.
  - Bind custom domain DNS on **Hostinger** and verify Gmail SMTP / Resend SPF/DKIM deliverability.

---

### Phase 2: Growth & Expansion (Post-MVP)
1. **Digital Payments (`feat/payments`):** Implement `bKash`, `Nagad`, and `SSLCommerz` / Card adapters behind `IPaymentProvider` without changing core order creation logic.
   - **Dev / Demo Option:** Add a **Stripe Test Mode** adapter (`ENABLE_STRIPE_TEST=true`) for free local card & webhook testing (note: Stripe does not support live Bangladesh BDT merchant payouts).
   - **Zero-Fee BD Option:** Optionally support **Manual bKash / Nagad (TrxID verification)** with admin approval before automated live gateways are onboarded.
2. **Courier Integrations (`feat/couriers`):** Plug in Steadfast / Pathao / RedX adapters behind `ICourierProvider` for automated parcel booking, label generation, and live tracking webhooks.
3. **Database Migration (Optional, `refactor/postgres-prisma`):** Swap MongoDB repositories for PostgreSQL / Supabase implementations if relational reporting or Supabase features are needed.
4. **Customer Growth Features:** Discount coupons/promo codes, verified product reviews & ratings, wishlist, Bangla language toggle (`EN` / `BN`), and SMS order alerts (BD SMS gateway).
5. **Agentic Tooling:** Add workspace skills & subagents for automated code review, E2E testing, and design-parity checks.

## 4. Infrastructure & Cost Plan (MVP)
| Component | Service | Plan / Role |
| :--- | :--- | :--- |
| Frontend (`apps/web`) | Vercel | Free / Hobby tier (zero sleep, global CDN) |
| Backend (`apps/api`) | Vercel (Serverless Express) | Free / Hobby tier (zero sleep, always responsive) |
| Database | MongoDB Atlas | Free M0 Cluster (Singapore region `ap-southeast-1` for low BD latency) |
| Images | Cloudinary | Free tier (auto WebP/AVIF, responsive transforms) |
| Videos | YouTube (Unlisted/Public embeds) | Free, zero bandwidth cost |
| Domain DNS | Hostinger | Existing Shared Business plan domain |
| Business Email & Transactional | Gmail / Resend | Gmail for business inbox; Resend or Gmail SMTP for transactional emails |
