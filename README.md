# SEVEN WEAR — Minimalist E-Commerce Store for Bangladesh

**SEVEN WEAR** (formerly *SHOKH*) is a modern, minimalist e-commerce storefront and operations platform built for Bangladesh, offering **Watches, Glasses, T-Shirts, and Gift Products** with nationwide **Cash on Delivery (COD)**, guest & logged-in checkout across all 64 districts, live order tracking, and a full-featured Admin Panel.

> **Live Production:**
> - **Storefront:** [sevenwear.live](https://sevenwear.live)
> - **API Health:** [api.sevenwear.live/api/health](https://api.sevenwear.live/api/health)
> - **Figma Design:** [View Figma Workspace](https://www.figma.com/design/aKSMBxO1tECV6skImUilSm/Shokh?node-id=0-1&t=ghO8JugReTdcYFP3-1)


---

## Figma Design Showcase (Minimal Luxe)

All 21 storefront, account, and admin screens were designed **Figma-first** for both **Desktop (`1440px`)** and **Mobile (`390px`)** using the **Minimal Luxe** palette (`#F8F9FA` Cool Porcelain, `#1F1F1F` Charcoal, `#C8A96B` Brushed Gold). See the full tracker in [docs/figma-workflow.md](./docs/figma-workflow.md).

### Design System & Landing Page

| Desktop (`1440px`) | Mobile (`390px`) |
| :---: | :---: |
| ![SHOKH Landing Page Desktop](./design/figma/01-landing-desktop.svg) | ![SHOKH Landing Page Mobile](./design/figma/01-landing-mobile.svg) |

### Storefront, Product Detail & Checkout

| Catalog (`/shop`) | Product Detail (`/product/[slug]`) |
| :---: | :---: |
| ![SHOKH Products Desktop](./design/figma/02-products-desktop.svg) | ![SHOKH Product Detail Desktop](./design/figma/03-product-detail-desktop.svg) |

| Checkout (`/checkout`) | Order Tracking (`/track-order`) |
| :---: | :---: |
| ![SHOKH Checkout Desktop](./design/figma/04a-checkout-desktop.svg) | ![SHOKH Order Tracking Desktop](./design/figma/04c-order-tracking-desktop.svg) |

### Admin Panel (`/admin`)

| Admin Dashboard (`/admin`) | Order Manager (`/admin/orders`) |
| :---: | :---: |
| ![SHOKH Admin Dashboard Desktop](./design/figma/07a-admin-dashboard-desktop.svg) | ![SHOKH Admin Orders Desktop](./design/figma/07c-admin-orders-desktop.svg) |

<details>
<summary>View Minimal Luxe Design System Sheet</summary>

![SHOKH Design System Desktop](./design/figma/00-design-system-desktop.svg)

</details>

---

## Key Features

### For Shoppers
- **Curated Catalog:** Browse **Watches**, **Glasses**, **T-Shirts**, and **Gifts** with category filters, attribute/price sorting, and animated search.
- **Rich Product Detail Pages:** Color-to-image gallery sliding, zoomable image lightbox modal, StarTech-style specification & description tabs, and embedded YouTube showcase videos.
- **Flexible Checkout (Guest & Account):** Order as a guest or sign in (Email/Password or **Continue with Google**) to save Bangladesh delivery addresses and view order history.
- **Bangladesh-Ready Shipping:** 8 Divisions & 64 Districts selector, `01XXXXXXXXX` phone validation, 2-tier flat delivery fee (Inside Dhaka vs. Outside Dhaka), and configurable free-shipping threshold.
- **Live Order Tracking:** Track any parcel via Order Number + Phone on `/track-order` through `Pending → Confirmed → Shipped → Delivered`.

### For Store Admins (`/admin`)
- **Analytics Dashboard:** Revenue, order status breakdown, COD cash flow, top-selling products, and low-stock restock alerts.
- **Product & Variant Manager:** Full CRUD with SKU/color/size stock control, Cloudinary image uploads, external URLs, and YouTube video embeds.
- **Order Pipeline & Printing:** Status updates (with automatic stock restoration on `Cancelled` / `Returned`), courier tracking, COD risk flags, and **1-click printable COD Packing Slip / Invoice**.
- **Store Settings:** Configurable Inside/Outside Dhaka fees, free-shipping threshold, and announcement bar.


---

## Tech Stack & Monorepo Structure

| Layer | Stack |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), TypeScript, Tailwind CSS, Framer Motion (`apps/web`) |
| **Backend** | Node.js, Express, TypeScript, Zod, JWT HTTP-only cookies, Repository Pattern (`apps/api`) |
| **Shared** | Shared types, Zod schemas, BD Divisions/Districts dataset (`packages/shared`) |
| **Database** | MongoDB (Mongoose with atomic transactions for COD stock deduction) |
| **Media & Email** | Cloudinary + YouTube URLs; Nodemailer (Gmail SMTP) / Resend |
| **Hosting** | Vercel (`sevenwear.live` & `api.sevenwear.live`) + Name.com DNS |

---

## Quick Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   - Copy `apps/api/.env.example` → `apps/api/.env` (set `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and optional Cloudinary / SMTP / `GOOGLE_CLIENT_ID`).
   - Copy `apps/web/.env.example` → `apps/web/.env.local` (`NEXT_PUBLIC_API_URL=http://localhost:4000/api` and optional `NEXT_PUBLIC_GOOGLE_CLIENT_ID`).
3. **Build shared types & seed demo data:**
   ```bash
   npm run build --workspace=@shokh/shared
   npm run seed --workspace=@shokh/api
   ```
4. **Run API & Web locally:**
   ```bash
   npm run dev:api   # http://localhost:4000
   npm run dev:web   # http://localhost:3000
   ```

---

## Documentation

Start with [`AGENTS.md`](./AGENTS.md) for engineering rules and project conventions:

- [Project Plan & Roadmap](./docs/project-plan.md)
- [System Architecture](./docs/architecture.md)
- [Database Schema & Migration Strategy](./docs/database-schema.md)
- [Pages & Features Specification](./docs/pages-and-features.md)
- [Design System](./docs/design-system.md) & [Design Tokens JSON](./design/tokens.json)
- [Figma Design Workflow & Tracker](./docs/figma-workflow.md)
- [Deployment & Release Guide](./docs/deployment-and-release.md)
- [Git Workflow, PRs & Tags](./docs/git-workflow.md)
- [Commit & Batch History](./docs/project-commits.md)
