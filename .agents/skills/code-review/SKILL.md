---
name: code-review
description: >-
  Enforces SHOKH engineering standards, Repository Pattern, TypeScript strictness,
  security hygiene, and Minimal Luxe design parity. Use before merging any branch
  or when reviewing code changes.
---

# SHOKH Code Review Checklist

Review every diff against `AGENTS.md` and `docs/architecture.md` with a senior-engineer bar:

## 1. Architecture & Repository Pattern (Mandatory)
- [ ] **Strict Layering:** `controllers -> services -> repositories`. Controllers handle HTTP/Zod parsing; Services hold business logic; Repositories own all Mongoose/MongoDB queries.
- [ ] **Zero DB Leaks:** Services and controllers NEVER import Mongoose models, `ObjectId`, or raw Mongo operators. All entity IDs are opaque `string`s.
- [ ] **Provider Abstractions:** Payments (`IPaymentProvider`), couriers (`ICourierProvider`), and emails (`IEmailProvider`) sit behind interfaces.

## 2. TypeScript, Validation & Code Quality
- [ ] Strict TypeScript (`noImplicitAny`, no unsafe `as any` casts).
- [ ] Shared types, BD divisions/districts, constants, and Zod schemas live in `packages/shared` (not duplicated between `web` and `api`).
- [ ] Functions are small, single-purpose, with shallow nesting and early returns; no duplicated logic.
- [ ] **Code Comments Standard:** Every code file (`.ts`, `.tsx`, `.js`, `.mjs` — excluding `.json`, `.env*`, and auto-generated files) starts with a 2–3 line header comment explaining the file, and major functions/classes have concise comments.
- [ ] Existing comments and docs are preserved unless intentionally updated.

## 3. Security Gate (Mandatory)
- [ ] Run or cross-check the `security-audit` skill for all auth, order, admin, and media changes.
- [ ] No client-trusted prices/shipping fees; atomic stock updates; non-blocking async email dispatch.

## 4. UI & Design Parity
- [ ] Colors, typography, spacing, and radii match `design/tokens.json` (Minimal Luxe: `#F8F9FA`, `#EEF0F3`, `#1F1F1F`, `#C8A96B`, `#6E7C7C`, `#DCE0E6`).
- [ ] Animations are subtle (`150ms–250ms`, ease-out) and accessible.
- [ ] Both Desktop (`1440px`) and Mobile (`390px`) layouts are verified.
