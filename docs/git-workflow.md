# Git Workflow, Branching, PRs & Tags

> Keep the repository clean: **never commit directly to `main`**, keep **at most 1–2 active branches** at a time, merge via Pull Request, and **delete merged branches** immediately (locally and on GitHub).

---

## 1. Branching Strategy (Lean & Low-Clutter)

| Branch | Purpose | Lifetime |
| :--- | :--- | :--- |
| `main` | Protected source of truth (approved docs, approved designs, production code) | Permanent |
| `design/figma-ui` | **Single branch for all Phase 0 Figma designs** (Design System + all pages, Desktop & Mobile SVGs) | Merged to `main` once all Figma designs are approved, then deleted |
| `feat/<milestone>` | Phase 1+ feature/milestone branches (e.g., `feat/monorepo-setup`, `feat/api-core`, `feat/storefront`, `feat/admin-panel`) | Merged to `main` via PR, then deleted |
| `fix/<issue>` | Targeted bug fixes | Merged to `main` via PR, then deleted |

### Rules
1. **No branch-per-page for Figma:** All Figma SVG designs and `docs/figma-workflow.md` updates live on `design/figma-ui` until Phase 0 is complete.
2. **One active branch per milestone:** Finish, PR, merge, and delete the current branch before starting the next milestone branch.
3. **Never commit directly to `main`.**

---

## 2. Conventional Commits

Format: `<type>: <concise summary>`

| Type | When to Use |
| :--- | :--- |
| `feat:` | New application feature, endpoint, or page |
| `design:` | Figma SVGs, `design/tokens.json`, `docs/design-system.md` |
| `docs:` | `AGENTS.md`, `README.md`, `docs/*.md` |
| `fix:` | Bug fix |
| `refactor:` | Code restructuring without behavior change |
| `test:` | Unit, integration, or E2E tests |
| `chore:` | Tooling, dependencies, configs, repo maintenance |

---

## 3. Pull Request & Branch Cleanup Loop

1. Push active branch: `git push -u origin <branch>` (performed by the agent at milestone completion).
2. Open Pull Request targeting `main` on GitHub (`SHOKH-BD`) (performed by the agent).
3. Review & Merge PR into `main` (**merged manually by the user**).
4. **Delete old branch** on GitHub and locally (after the user merges):
   ```bash
   git checkout main
   git pull origin main
   git branch -d <branch>
   git push origin --delete <branch>
   git fetch --prune
   ```

---

## 4. Release & Milestone Tags

Use annotated Git tags on `main` after major milestones are merged:

| Tag | Milestone |
| :--- | :--- |
| `v0.1.0-docs` | Project plan, architecture, DB schema, and synced Design System docs |
| `v0.2.0-figma` / `v0.4.0-figma-approved` | All MVP Figma designs (Desktop `1440px` & Mobile `390px`) approved |
| `v0.3.0-api` | Monorepo + Express API + MongoDB Repository Layer + Email Notifications ready |
| `v0.5.0-storefront` | Full Next.js Storefront, PDP, Checkout & Order Tracking ready |
| `v0.7.0-admin` | Protected Admin Panel (Dashboard, Products, Orders, Customers, Settings) ready |
| `v1.0.0-mvp` | Full SHOKH MVP (Storefront + COD Checkout + Admin Panel) live on Vercel |
| `v1.1.0-payments` | Phase 2 Digital Payments (`bKash`, `Nagad`, `SSLCommerz`) live |
| `v1.2.0-couriers` | Phase 2 Courier APIs (`Steadfast` / `Pathao` / `RedX`) live |

Tagging command (run on `main` after PR merge):
```bash
git tag -a v0.3.0-api -m "Milestone: Backend API, Repository Layer & Email Service"
git push origin v0.3.0-api
```

---

## 5. Whole-Project Branch, Commit, PR & Tag Plan

Use **1 active branch per milestone** with logical, reviewable Conventional Commits (~24–32 commits across Phase 1 MVP; ~12–16 commits across Phase 2).

### Phase 0 (Completed)
- **Merged:** `design/figma-ui`, `docs/phase-1-handover` → tagged `v0.4.0-figma-approved`.
- **Prep PR (`docs/roadmap-and-skills`):** Detailed Phase 1/2 roadmap, Customer & Admin order emails, `.agents/skills/` (`security-audit`, `chrome-e2e-qa`, `code-review`, `pr-checklist`) → PR → Merge to `main` → Delete branch.

### Phase 1: MVP Build (~24–32 Commits, 5 PRs)
| Milestone | Branch | Planned Logical Commits | PR & Gate | Tag on `main` |
| :--- | :--- | :--- | :--- | :--- |
| **1.1 Monorepo** | `feat/monorepo-setup` | 3–4 (`chore: init workspaces`, `feat: packages/shared types & BD districts`, `feat: apps/web tailwind tokens`, `feat: apps/api express skeleton`) | PR #1 (Code Review + Typecheck) | — |
| **1.2 Backend Core** | `feat/api-core` | 7–9 (`feat: mongo & repository interfaces`, `feat: auth jwt cookies & google oauth`, `feat: product/variant CRUD & stock`, `feat: cloudinary & youtube validation`, `feat: COD orders & atomic stock`, `feat: customer & admin order emails`, `feat: admin analytics endpoints`, `test: api & security integration tests`) | PR #2 (Security Audit #1 + Tests + Code Review) | `v0.3.0-api` |
| **1.3 Storefront UI** | `feat/storefront` | 6–8 (`feat: navbar, footer & cart drawer`, `feat: home & shop/category filters`, `feat: PDP gallery, zoom modal & youtube lite`, `feat: checkout & BD shipping calc`, `feat: order tracking & auth/account pages`, `test: chrome E2E storefront & checkout`) | PR #3 (Security Audit + Chrome E2E + Code Review) | `v0.5.0-storefront` |
| **1.4 Admin Panel** | `feat/admin-panel` | 5–6 (`feat: protected admin shell & KPI dashboard`, `feat: product/variant & media manager`, `feat: order manager & printable slip`, `feat: customers COD risk & settings`, `test: chrome E2E admin & RBAC checks`) | PR #4 (Security Audit + Chrome E2E + Code Review) | `v0.7.0-admin` |
| **1.5 QA & Launch** | `chore/launch-mvp` | 3–5 (`test: full E2E & concurrency smoke suite`, `fix: pre-launch polish`, `chore: vercel & SMTP prod config`, `docs: release notes`) | PR #5 (Full Security + Chrome E2E + PR Checklist) | `v1.0.0-mvp` |

### Phase 2: Growth & Expansion (~12–16 Commits, 3–4 PRs)
| Milestone | Branch | Planned Logical Commits | PR & Gate | Tag on `main` |
| :--- | :--- | :--- | :--- | :--- |
| **2.1 Payments** | `feat/payments` | 4–5 (`feat: IPaymentProvider bKash/Nagad/SSLCommerz`, `feat: webhook signature verification`, `feat: checkout payment selector`, `test: payment & security tests`) | PR #6 (Security Audit #1 + Chrome E2E) | `v1.1.0-payments` |
| **2.2 Couriers** | `feat/couriers` | 3–4 (`feat: ICourierProvider Steadfast/Pathao/RedX`, `feat: admin 1-click parcel booking`, `test: courier webhook tests`) | PR #7 (Security Audit + Chrome E2E) | `v1.2.0-couriers` |
| **2.3 Growth & DB** | `feat/growth-features` / `refactor/postgres-prisma` | 5–7 (`feat: coupons, reviews, wishlist, BN toggle, SMS`, optional `refactor: postgres/supabase repositories`) | PR #8 (Full Gate) | `v2.0.0-growth` |
