---
name: chrome-e2e-qa
description: >-
  End-to-end browser QA and feature verification in Google Chrome using the
  chrome-devtools MCP server. Use when testing storefront, checkout, auth, or
  admin UI features on Desktop (1440px) and Mobile (390px) viewports.
---

# SHOKH Chrome E2E QA Workflow

Use the `chrome-devtools-plugin_chrome-devtools` MCP server to test real user flows in **Google Chrome** on both **Desktop (`1440x900`)** and **Mobile (`390x844`)** viewports.

## 1. Pre-flight
1. Ensure `apps/web` (e.g., `http://localhost:3000`) and `apps/api` (e.g., `http://localhost:4000`) are running.
2. Call `new_page` / `navigate_page` to open the target URL in Chrome.
3. Also consult the `chrome-devtools` and `cookie-debugging` skills when inspecting console errors, network requests, or auth cookies.

## 2. Core Flows to Test

### Flow A — Discovery & Product Detail (`/`, `/shop`, `/product/[slug]`)
- Verify navbar categories (`Watches`, `Glasses`, `T-Shirts`, `Gifts`), Announcement Bar, and Cart Drawer.
- On `/product/[slug]`:
  - Verify thumbnails sit **below** the main image.
  - Click color swatches and confirm the gallery slides to the matching image.
  - Click the main image to open the **Image Lightbox & Zoom Modal** and test Zoom In/Out + Prev/Next.
  - Verify the StarTech-style **Specifications & Description** tabs below the hero.
  - If a YouTube video is attached, verify the lite-embed facade loads the iframe only on click.

### Flow B — Cart & COD Checkout (`/checkout`, `/order/[orderNumber]`)
- Add an item to cart → open Cart Drawer → proceed to `/checkout`.
- Test **Guest Checkout**:
  - Validate BD Phone (`01XXXXXXXXX`) error handling with an invalid number, then a valid number.
  - Test cascading **Division → District** dropdowns (`Dhaka` vs outside Dhaka) and verify the shipping fee updates live (`Inside Dhaka` vs `Outside Dhaka`, or `৳0` above free-shipping threshold).
  - Submit COD order → verify redirect to `/order/[orderNumber]` with status timeline (`Pending → Confirmed → Shipped → Delivered`).
  - Verify both **Customer Confirmation Email** (if email provided) and **Admin Order Alert Email** were triggered in API logs / test inbox.

### Flow C — Auth & Admin Panel (`/login`, `/admin`)
- Verify `/admin` redirects or blocks unauthenticated and `CUSTOMER` users.
- Log in as `ADMIN` → inspect `Set-Cookie` / cookies (`HttpOnly`, `SameSite=Lax`).
- Test `/admin` KPIs/charts, `/admin/products` (create/edit product + variant stock), `/admin/orders` (update status `Pending → Confirmed` and test `Cancelled` stock restoration), and `/admin/settings`.

## 3. Responsive & Health Checks
- Call `resize_page` for **Desktop (`1440x900`)** and **Mobile (`390x844`)** on key pages and capture `take_screenshot` to check for horizontal overflow, clipped text, or broken Minimal Luxe styling (`#F8F9FA`, `#1F1F1F`, `#C8A96B`).
- Call `list_console_messages` → **0 uncaught errors**.
- Call `list_network_requests` → **0 unexpected `4xx/5xx` responses**.
