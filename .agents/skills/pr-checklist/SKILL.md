---
name: pr-checklist
description: >-
  Pre-PR verification gate, Git workflow compliance, PR description template, and
  post-merge branch cleanup for SHOKH. Use before opening or merging any Pull Request.
---

# SHOKH PR Checklist & Git Gate

Follow `docs/git-workflow.md` and `AGENTS.md` strictly before creating or merging any PR.

## 1. Branch & Commit Hygiene
- [ ] **Never on `main`:** Changes live on a single active milestone branch (`feat/*`, `fix/*`, `docs/*`, `chore/*`).
- [ ] **Conventional Commits:** Commits use `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- [ ] **Lightweight Per-Commit:** On individual commits, only run fast local checks (`tsc --noEmit`, `eslint`). Save AI subagent reviews and Chrome E2E for the PR gate below to minimize token usage.

## 2. Mandatory Verification Gate (Run Once Per PR on `git diff main...HEAD`)
Review the net branch diff (`git diff main...HEAD`) rather than commit-by-commit:
1. **Security Audit (Highest Priority):** Run `security-audit` checklist & active security tests → **0 Critical/High issues**.
2. **Build, Lint & Automated Tests:**
   - Typecheck (`tsc --noEmit`), lint, and unit/integration tests pass across `apps/web`, `apps/api`, and `packages/shared`.
3. **Chrome E2E QA (for UI/API milestones):**
   - Run `chrome-e2e-qa` in Google Chrome on Desktop (`1440px`) and Mobile (`390px`) → **0 console errors, 0 unexpected network failures**.
4. **Code Review:** Run `code-review` checklist on `git diff main...HEAD` (Repository Pattern, `packages/shared` reuse, `design/tokens.json` parity).
5. **Docs Sync:** Update `docs/*.md` if schemas, endpoints, or features changed.

## 3. PR Description Template
```markdown
## Summary
- <concise bullet list of changes>

## Verification
- [ ] Security Audit (`security-audit` — 0 Critical/High findings)
- [ ] Typecheck, Lint & API/Unit Tests pass
- [ ] Chrome E2E QA (`1440px` Desktop & `390px` Mobile)
- [ ] Code Review (`code-review` — Repository Pattern & tokens synced)
```

## 4. Post-Merge Cleanup
After merging the PR to `main`:
1. Switch to `main` and pull latest (`git checkout main && git pull`).
2. Delete the merged branch locally and on GitHub (`git branch -d <branch>` and `git push origin --delete <branch>`).
3. Tag milestone releases when applicable (`v0.3.0-api`, `v1.0.0-mvp`).
