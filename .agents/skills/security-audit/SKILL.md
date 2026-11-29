---
name: security-audit
description: >-
  Highest-priority security audit and active security testing workflow for SHOKH.
  Use before any PR, when implementing auth, orders, admin routes, file/URL media
  inputs, or whenever the user asks for security testing or a security review.
---

# SHOKH Security Audit & Testing (Priority #1)

Security is the **highest priority** gate in this project. No milestone or PR may be marked complete if any **Critical** or **High** security issue remains unresolved.

## 1. Static & Architecture Security Checklist

### A. Authentication, Sessions & RBAC
- [ ] **JWT Cookies:** `accessToken` (15m) and `refreshToken` (7d–30d) are stored ONLY in `HTTP-only`, `Secure` (in prod), `SameSite=Lax` cookies — never in `localStorage` or response bodies.
- [ ] **Password Hashing:** `bcrypt` with cost factor >= 12. Password hashes are never returned in API responses or logs.
- [ ] **Forgot/Reset Password:** Cryptographically random token; only its SHA-256 hash is stored with a 30-minute expiry; token is invalidated immediately on use.
- [ ] **Route Guards & IDOR Prevention:**
  - All `/api/admin/*` routes enforce BOTH `requireAuth` and `requireAdmin`.
  - `/api/orders/:orderNumber` and `/api/account/*` verify resource ownership (`order.userId === req.user.id`) or guest `orderNumber + phone` match. Never expose another user's PII or orders.

### B. Input Validation, Injection & XSS
- [ ] **Zod Everywhere:** Every `POST`, `PATCH`, `PUT`, `DELETE`, and query-param endpoint validates inputs with Zod schemas from `packages/shared` before touching services.
- [ ] **NoSQL Injection Prevention:** Services and controllers NEVER pass raw `req.body` or `req.query` objects into Mongoose/Mongo queries. All DB access goes through typed Repository methods.
- [ ] **XSS & Media URL Safety:**
  - No `dangerouslySetInnerHTML` with user/admin HTML.
  - YouTube URLs are strictly parsed for a valid 11-char `videoId` (`youtube.com`, `youtu.be` allowlist) before embedding.
  - External image URLs are validated (`https://` only, no `javascript:` or `data:` URIs).

### C. Business Logic, Integrity & Concurrency
- [ ] **Server-Side Price & Shipping Calculation:** Order creation ALWAYS looks up product/variant prices and delivery fees (`Inside Dhaka` vs `Outside Dhaka` + free-shipping threshold) from the database on the server. Client-submitted prices, totals, or shipping fees are ignored.
- [ ] **Atomic Stock Deduction:** Stock deduction uses atomic conditional updates (`stock >= quantity`) so concurrent checkouts cannot oversell or drive stock negative.
- [ ] **Rate Limiting & Headers:**
  - Rate limiting enabled on `/api/auth/*` and `/api/orders`.
  - `helmet()` enabled; strict CORS allowing only the configured `apps/web` origin with `credentials: true`.
- [ ] **Secrets Hygiene:** No API keys, JWT secrets, Mongo URIs, or SMTP passwords in git. `.env*` files are gitignored.

## 2. Active Security Tests to Execute

Run these checks against the running API & Web app (via automated test scripts or `curl` / Chrome DevTools):
1. **Unauthenticated & Privilege Escalation Test:** Hit `GET/POST/PATCH/DELETE /api/admin/*` with no cookie and with a `CUSTOMER` cookie → must return `401` / `403`.
2. **IDOR Test:** Fetch another customer's order without matching `userId` or `orderNumber + phone` → must return `403` / `404`.
3. **Price & Shipping Tampering Test:** Submit `POST /api/orders` with manipulated `total: 1` or `shippingFee: 0` → server must compute and persist the true `৳` total from DB prices.
4. **NoSQL Injection Probe:** Send `{"email": {"$ne": null}, "password": {"$ne": null}}` to `/api/auth/login` → Zod must reject with `400`.
5. **Cookie Flags Inspection:** Use Chrome DevTools (`cookie-debugging` skill / `list_network_requests`) to verify `HttpOnly` and `SameSite=Lax` on auth cookies.
6. **Dependency Audit:** Run `npm audit --audit-level=high` (or `pnpm audit --prod`) across workspace packages.

## 3. Output Format
Report findings grouped by severity (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) with exact `file:line` links and remediation steps. Mark **BLOCKED** if any `CRITICAL` or `HIGH` issue exists.
