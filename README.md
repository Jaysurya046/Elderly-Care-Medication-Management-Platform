# Elder Care & Medication Management Platform

> A consent-first, offline-resilient, accessible household care platform designed to empower older adults to manage daily medicines, doctor appointments, and routines independently while keeping family and caregivers informed.

---

## Core Principles

1. **Elder Sovereignty & Privacy by Default**: The older adult owns their Care Profile, approves every care-circle member and permission scope explicitly, can revoke access on the next request, and can mark appointments or care notes as private.
2. **Dignified Accessibility (Senior Mode)**: Designed for shared household tablets and mobile phones with `A` / `A+` / `A++` text scaling (`16px`–`20px` root scale), WCAG AAA High Contrast mode (`#000000` / `#FFFFFF` / `#FFFF00`), minimum `48×48px` touch targets, multi-language support (`en`, `es`, `hi`), and Web Speech API read-aloud (`ReadAloudButton`).
3. **Safe-by-Default Notifications**: Reminder and escalation emails never expose medicine names or clinical diagnoses unless explicitly opted in per profile, and respect quiet hours (`22:00–06:30`) in the elder's local IANA timezone.
4. **Append-Only Security Auditing**: Sensitive reads, grant changes, dose actions, and emergency card views write immutable `AuditLog` records with HMAC-hashed client IPs and sanitized metadata.
5. **No Automated Medical Advice**: Software never recommends, alters, or diagnoses dosages. Schedules are human-confirmed, and insights remain strictly descriptive.

---

## Key Implemented Capabilities

- **Senior Mode (`/senior`)**:
  - Focused `Next Due` medication band and 4 mealtime/sleep blocks (`Morning`, `Afternoon`, `Evening`, `Bedtime`) in the elder's IANA timezone (default `Asia/Kolkata`, DST-safe).
  - 1-tap `I Took This Medicine`, 15-minute snooze, and reason-captured skip workflows.
  - **Offline PWA Support (`sw.js` + `manifest.json`)**: Queues dose actions locally with idempotent `clientActionId` keys and reconciles automatically on reconnect (handling `409 Conflict` safely).
  - PIN-protected exit modal (`4–6` digit passcode) before entering caregiver controls.
- **Care Circle Dashboard (`/dashboard`)**:
  - Real 7-day and 30-day adherence percentages, consecutive-day streaks, and deterministic missed-dose pattern insights.
  - Prescription management with tablet inventory counts, days-of-supply estimates, and low-stock refill alerts.
  - Doctor appointments with travel buffer reminders, care notes with per-item privacy flags, multi-profile switching, JSON/CSV data export, and 30-day scheduled profile deletion with cancellation.
  - Granular Care Circle invitation, elder confirmation, scope editing, member removal, and ownership transfer.
- **Printable Emergency Medical Card (`/profiles/[id]/emergency`)**:
  - Wallet/refrigerator-ready medical summary showing blood type, critical allergies, chronic conditions, active medications, emergency contacts, and physician/hospital info.
  - Accessible without full login via a revocable 8-character emergency code, with instant code rotation from the dashboard.
- **Background Worker (`apps/worker`)**:
  - BullMQ + Redis worker handling scheduled daily dose generation, timezone-aware reminders, auto-miss transitions, critical escalation alerts, and scheduled account purges.
- **Visual System (`DESIGN.md`)**:
  - Built on the **Apothecary Ledger & Linseed Folio** system — warm linseed-cream paper (`#FBF8F1`), walnut charcoal ink (`#1E1B18`), botanical forest (`#1B4332`), and warm terracotta urgency (`#A63A1E`), passing WCAG 2.2 AA and strict CSP without `'unsafe-eval'` or external font stylesheets.

---

## Repository Architecture

This repository is organized as a `pnpm` monorepo:

```text
├── apps/
│   ├── web/                # Next.js 15 App Router UI, REST APIs, PWA & Playwright E2E
│   │   ├── Dockerfile      # Multi-stage production container for Next.js web app
│   │   ├── e2e/            # Playwright + @axe-core/playwright accessibility & flow specs
│   │   ├── next.config.ts  # Strict Content-Security-Policy (no unsafe-eval) & security headers
│   │   └── public/         # PWA manifest.json, service worker (sw.js), icons
│   └── worker/             # BullMQ async worker (reminders, auto-miss, escalations, purges)
│       └── Dockerfile      # Multi-stage production container for background worker
├── packages/
│   ├── core/               # Pure domain logic: dose state machine, schedule engine, permissions, adherence
│   ├── db/                 # Prisma schema, PostgreSQL migrations, demo seed script
│   ├── ui/                 # Shared accessible primitives (Button, Badge, ReadAloudButton)
│   └── email/              # React Email templates (safe reminders, escalations, digests)
├── docs/
│   ├── PRD.md              # Product requirements, personas & user journeys
│   ├── ARCHITECTURE.md     # System boundaries, data flows & failure modes
│   ├── DECISIONS.md        # Architectural decision records (ADRs)
│   ├── THREAT_MODEL.md     # Security threat model & mitigations
│   ├── ACCESSIBILITY.md    # WCAG 2.2 AA & Senior Mode accessibility specification
│   ├── API.md              # HTTP endpoint contracts
│   ├── RUNBOOK.md          # Operations & incident runbook
│   └── STATUS.md           # Implementation status & verification summary
├── .github/workflows/ci.yml # Automated CI pipeline (type-check, lint, Vitest, Playwright + Axe)
├── DESIGN.md               # Visual design tokens, rules & component standards
├── PRODUCT.md              # Product context & accessibility constraints
├── CONTRIBUTING.md         # Collaboration workflow & engineering invariants
├── docker-compose.yml      # Local PostgreSQL 16, Redis 7 & Mailpit (SMTP + Web UI)
└── package.json
```

---

## Quick Start

### 1. Prerequisites
- **Node.js**: `v20.x` or `v22.x`
- **pnpm**: `v10+` or `v12+` (`packageManager: pnpm@12.21.0`)
- **Docker & Docker Compose** (for local PostgreSQL, Redis, and Mailpit)

### 2. Environment Setup
Copy the environment template and adjust values if needed:
```bash
cp .env.example .env
```

Key environment variables in `.env.example`:
- `DATABASE_URL`: PostgreSQL connection string (`postgresql://postgres:postgres@localhost:5432/elder_care?schema=public`)
- `REDIS_URL`: Redis connection string (`redis://localhost:6379`)
- `AUTH_SECRET`: Session signing secret (minimum 32 characters)
- `APP_ENCRYPTION_KEY`: 32-byte hex key for AES-256-GCM TOTP secret encryption
- `EMAIL_PROVIDER`: `"mailpit"` for local development or `"resend"` in production
- `DEFAULT_TIMEZONE`: Default profile IANA timezone (`Asia/Kolkata`)

### 3. Start Local Infrastructure
Launch PostgreSQL, Redis, and Mailpit:
```bash
docker compose up -d
```
- **PostgreSQL**: `localhost:5432` (User: `postgres`, Password: `postgres`, DB: `elder_care`)
- **Redis**: `localhost:6379`
- **Mailpit Web UI**: `http://localhost:8025` (SMTP: `localhost:1025`)

### 4. Install Dependencies & Generate Prisma Client
```bash
pnpm install
pnpm db:generate
```

### 5. Run Migrations & Seed Demo Data
```bash
pnpm db:migrate
pnpm db:seed
```

### 6. Start Development Servers
```bash
# Start Next.js web application (http://localhost:3000)
pnpm dev

# Start BullMQ background worker (in a separate terminal)
pnpm dev:worker
```

Or run a production build locally:
```bash
pnpm build
pnpm --filter @elder-care/web start
```

---

## Demo Accounts (Pre-Seeded)

Running `pnpm db:seed` creates two sample care profiles with medications, appointments, and care circle members:

### Profile 1: Smt. Kamala Devi (Pune, India — `Asia/Kolkata`)
- **Elder / Owner**: `kamala@eldercare.demo` (Password: `Password123!`, Quick PIN: `1234`)
  - *Emergency Access Code*: `EMRG8821`
  - *Medications*: Metformin 500mg, Telmisartan 40mg (`CRITICAL`), Shelcal 500
- **Caregiver**: `rajesh@eldercare.demo` (Password: `Password123!`, Quick PIN: `5678`)
  - *Permissions*: Manage medications & appointments, receives missed-dose alerts.

### Profile 2: Col. Ashok Verma (Retd.) (New Delhi, India — `Asia/Kolkata`)
- **Elder / Owner**: `ashok@eldercare.demo` (Password: `Password123!`, Quick PIN: `1234`)
  - *Emergency Access Code*: `EMRG9912`
  - *Medications*: Clopidogrel 75mg (`CRITICAL`), Atorvastatin 20mg
- **Caregiver**: `anita@eldercare.demo` (Password: `Password123!`, Quick PIN: `5678`)

---

## Testing, Accessibility & Containers

```bash
# Run TypeScript type-checking across all workspace packages
pnpm type-check

# Run ESLint & package checks
pnpm lint

# Run unit & integration tests (Vitest)
pnpm test

# Run Playwright E2E & @axe-core/playwright WCAG 2.2 AA checks
pnpm test:e2e
```

Production container images can be built via:
```bash
docker build -f apps/web/Dockerfile -t elder-care-web .
docker build -f apps/worker/Dockerfile -t elder-care-worker .
```

---

## Security & Privacy Highlights

- **Argon2id Hashing**: Memory-hard hashing for account passwords and 4–6 digit passcodes.
- **Revocable Database Sessions**: Server-side session records in PostgreSQL with opaque `httpOnly` cookies (`elder_care_session`) for instant revocation (no stateless JWTs).
- **AST-Verified Authorization**: Static TypeScript AST tests verify every profile API handler invokes `requireProfileAccess`.
- **Fail-Closed Rate Limiting**: Redis-backed brute-force protection on sign-in and passcode verification routes.
- **Strict Content Security Policy**: Enforced in `apps/web/next.config.ts` without `'unsafe-eval'`, with self-hosted/system typography and `frame-ancestors 'none'`.

---

## Contributing & Documentation

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and explore [docs/](docs/) and [DESIGN.md](DESIGN.md) for architecture, API, accessibility, and design details.

---

## License

This project is licensed under the [MIT License](LICENSE).
