# Contributing to Elder Care & Medication Management Platform

Thank you for your interest in contributing! This project coordinates daily medications and care routines for older adults and their families, so correctness, elder privacy, and accessibility come before feature velocity.

---

## Engineering & Safety Invariants

Every contribution must preserve the platform's core guarantees:

1. **No Automated Medical Advice**: Never add features or copy that recommend, alter, or diagnose dosages or treatments. All medication schedules and adjustments are human-confirmed.
2. **Elder Sovereignty & Route Guards**: Every profile-scoped API route handler must explicitly call `requireProfileAccess(...)` and honor per-member permission scopes and `isPrivate` flags. (This is enforced by automated AST tests in `apps/web/src/__tests__/security-route-guard.test.ts`.)
3. **Append-Only Audit Trail**: Sensitive health reads, permission changes, dose actions, and emergency card views must record sanitized `AuditLog` entries without leaking credentials or raw PHI.
4. **Safe-by-Default Notifications**: Reminder and alert emails must not include medicine names or diagnoses unless explicitly permitted by the elder's profile settings.
5. **Accessibility (WCAG 2.2 AA & Senior Mode)**:
   - Maintain `>= 4.5:1` contrast for body and placeholder copy (`>= 3:1` for large text) and verify WCAG AAA High Contrast mode (`body.high-contrast`) readability.
   - Preserve minimum `48×48px` touch targets on interactive controls, `A` / `A+` / `A++` text scaling (`data-text-size`), keyboard focus rings, and existing ARIA landmarks/labels.
6. **Strict CSP & Offline-Ready Assets**: Do not add `'unsafe-eval'` to `apps/web/next.config.ts` or load external font/CSS stylesheets (`fonts.googleapis.com`). Use local/system stacks and self-hosted assets.
7. **Visual Consistency (`DESIGN.md`)**: Follow the **Apothecary Ledger & Linseed Folio** visual tokens in `DESIGN.md` (`#FBF8F1` linseed paper, `#1E1B18` walnut ink, `#1B4332` botanical forest, `#A63A1E` terracotta urgency) rather than introducing generic SaaS blue boxes or emoji icons.

---

## Getting Started Locally

1. **Fork and clone** the repository, then install dependencies:
   ```bash
   pnpm install
   ```
2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
3. **Start PostgreSQL, Redis, and Mailpit** (requires Docker):
   ```bash
   docker compose up -d
   ```
4. **Prepare the database**:
   ```bash
   pnpm db:generate
   pnpm db:migrate
   pnpm db:seed
   ```
5. **Run the apps**:
   ```bash
   pnpm dev          # Web app on http://localhost:3000
   pnpm dev:worker   # BullMQ background worker
   ```

---

## Workflow & Pull Request Guidelines

1. **Create a focused branch** from `main`:
   - `feat/<short-description>` for new capabilities
   - `fix/<short-description>` for bug fixes
   - `docs/<short-description>` for documentation updates
   - `test/<short-description>` for test improvements
2. **Keep changes scoped**: Avoid unrelated formatting churn or modifying shared test harnesses unless required by your change.
3. **Preserve existing contracts**: Keep form IDs, ARIA contracts, and API response schemas backward-compatible unless intentionally versioned and documented in `docs/API.md`.
4. **Add or update tests** in `packages/core/src/__tests__/`, `apps/web/src/__tests__/`, `apps/worker/src/__tests__/`, or `apps/web/e2e/` for any behavioral or UI changes.

---

## Required Verification Before Opening a PR

Run the full validation suite locally before pushing:

```bash
pnpm type-check
pnpm lint
pnpm test
```

If you modify UI routes, styles, CSP headers, or authentication flows, also run the production build and Playwright + Axe E2E suite:

```bash
pnpm build
pnpm test:e2e
```

CI (`.github/workflows/ci.yml`) runs all of these checks automatically on every pull request.

---

## Reporting Issues & Security Vulnerabilities

- **Bugs & Feature Proposals**: Open a GitHub issue with clear reproduction steps, expected vs. actual behavior, and environment details. Never include real personal health information (PHI), real patient names, or production secrets in issues or screenshots.
- **Security Issues**: Please report suspected authentication, authorization, session, or privacy vulnerabilities privately to the repository maintainers rather than posting public exploit details.

---

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
