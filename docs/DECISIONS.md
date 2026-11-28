# Architecture & Design Decisions

This document records architectural, technical, and domain decisions made throughout the lifecycle of the Elder Care & Medication Management Platform, in compliance with Section 0 and Section 10 of `Goal.md`.

---

## Decision Log

### DEC-001: Monorepo Layout with pnpm Workspaces
- **Date**: 2026-11-21
- **Status**: Accepted
- **Context**: The platform consists of a web app (`apps/web`), background worker (`apps/worker`), Prisma DB package (`packages/db`), pure domain logic (`packages/core`), shared UI primitives (`packages/ui`), and email templates (`packages/email`).
- **Decision**: Use `pnpm` workspaces for dependency isolation, fast installation, and strict package boundary enforcement. Keep domain logic pure with zero external I/O dependencies in `packages/core`.
- **Rationale**: Direct compliance with `Goal.md` section 3 and section 12.

### DEC-002: Next.js 15 App Router & Server Actions
- **Date**: 2026-11-21
- **Status**: Accepted
- **Context**: The web application requires robust server-side authentication, high accessibility, PWA capabilities, and responsive UI for both Senior Mode and Care Circle Mode.
- **Decision**: Next.js 15 App Router with TypeScript (strict mode), Server Actions for mutating operations, and typed Route Handlers for API endpoints.
- **Rationale**: Matches specification in Section 3; enables fine-grained authorization via `requireProfileAccess` on every action and route.

### DEC-003: Database Engine & Primary Keys
- **Date**: 2026-11-21
- **Status**: Accepted
- **Context**: High-integrity medical and care data requiring transactional consistency, auditability, and reliable concurrency control.
- **Decision**: PostgreSQL with Prisma ORM. UUID primary keys (v4/gen_random_uuid()) and `timestamptz` for all timestamps stored strictly in UTC.
- **Rationale**: Mandated in Section 3 and Section 5. Prevents ID enumeration attacks and ensures timezone consistency.

### DEC-004: Pure Domain State Machine for Dose Lifecycle
- **Date**: 2026-11-21
- **Status**: Accepted
- **Context**: Dose transitions (`PENDING`, `TAKEN`, `LATE_TAKEN`, `SKIPPED`, `SNOOZED`, `MISSED`) have strict business rules, zero-floor stock decrements, and must prevent concurrent double-takes.
- **Decision**: Isolate the entire dose lifecycle state machine and validation in `packages/core`. Database updates use atomic conditional updates (`WHERE id = ? AND status = 'PENDING' AND stockCount > 0`) to prevent race conditions.
- **Rationale**: Mandated by Section 6.1 and Section 9.

### DEC-005: Timezone Handling & Quiet Hours
- **Date**: 2026-11-21
- **Status**: Accepted
- **Context**: Elders and caregivers may live in different time zones, but medication schedules belong strictly to the elder.
- **Decision**: Default new profiles to `Asia/Kolkata`. Store all instants in UTC in PostgreSQL. Expand schedules and calculate quiet hours (`22:00` to `06:30` by default) using the profile's IANA timezone via `date-fns-tz`. Critical medications bypass quiet hours; non-critical reminders defer to `06:30`.
- **Rationale**: Mandated by Section 1 (Principle 7) and Section 6.3.

### DEC-006: Safe Emails by Default
- **Date**: 2026-11-21
- **Status**: Accepted
- **Context**: Privacy of health information in notifications.
- **Decision**: By default, reminder emails never include medication names or diagnoses ("You have medicines due at 8:00 AM. Open the app to see them."). Only if the elder explicitly toggles `emailShowsMedicineNames = true` on their profile will medication names be included in email notifications.
- **Rationale**: Mandated by Section 1 (Principle 5) and Section 6.3.

### DEC-007: Append-Only Auditing and Zero Password Leakage
- **Date**: 2026-11-21
- **Status**: Accepted
- **Context**: Regulatory and privacy compliance for sensitive health information.
- **Decision**: `AuditLog` table is append-only. No application queries may delete or alter audit logs. Sensitive actions (profile access, health data reads, dose records, appointment changes, emergency views, exports) create audit logs with hashed IP and actor metadata. Never include passwords, passcodes, or health payload values in audit logs or API responses.
- **Rationale**: Mandated by Section 1 (Principles 2 & 3) and Section 8.

### DEC-008: Custom Database Sessions vs Auth.js v5
- **Date**: 2026-11-21
- **Status**: Accepted
- **Context**: Authentication architecture and immediate session revocation.
- **Decision**: Implemented opaque database sessions stored in PostgreSQL with 32-byte cryptographically secure random session tokens and httpOnly cookies, instead of Auth.js v5.
- **Rationale**: Direct database sessions guarantee instant revocation on the next HTTP request without relying on stateless JWT expiry or complex OAuth adapter synchronization.

### DEC-009: Strict Redis Rate Limiting with Test-Only In-Memory Fallback
- **Date**: 2026-11-21
- **Status**: Accepted
- **Context**: Brute force protection across distributed instances vs isolated unit/integration tests.
- **Decision**: Production rate limiting requires Redis and fails closed (503) if Redis is unreachable; in-memory fallback is strictly restricted to automated unit test environments.
- **Rationale**: Prevents silent degradation of brute force defenses in production multi-container deployments while keeping test runs isolated.

### DEC-010: Worker Bundling via tsup with Inlined Workspace Packages
- **Date**: 2026-11-21
- **Status**: Accepted
- **Context**: Background worker execution in containerized environments.
- **Decision**: Bundle `apps/worker` via `tsup` inlining internal monorepo packages (`@elder-care/core`, `@elder-care/db`, `@elder-care/email`) into `dist/index.js`.
- **Rationale**: Eliminates runtime Node.js ESM module resolution errors (`ERR_MODULE_NOT_FOUND` and `.ts` extension mismatch) in production.

### DEC-011: Prisma Migrations with Drift Detection in CI (Corrected in Phase 8d-3)
- **Date**: 2026-11-21 (Corrected: 2026-11-26)
- **Status**: Accepted (Amended)
- **Context**: Database schema lifecycle and CI verification.
- **Decision**: Replace `prisma db push` with committed SQL migrations under `packages/db/prisma/migrations/` and enforce a drift check in CI via `prisma migrate diff --exit-code`.
- **Correction Note (Phase 8d-3)**: The original implementation in `.github/workflows/ci.yml` executed `prisma migrate diff ... --script`, which generated a diff script but always exited with status 0 even when schema drift was present. During Phase 8d-3 audit, this was corrected by replacing `--script` with `--exit-code`, guaranteeing that any undetected migration drift causes immediate CI pipeline failure.
- **Rationale**: Guarantees deterministic, traceable database schema evolution with automated drift prevention.

### DEC-012: Atomic Dose Transitions and Zero-Floor Stock Decrement
- **Date**: 2026-11-21
- **Status**: Accepted
- **Context**: Preventing race conditions between concurrent caregivers recording the same dose and preventing negative inventory.
- **Decision**: Implemented single-transaction conditional update on `DoseEvent` matching `{ id, status: previousStatus, stockDecremented: false }`, raising `ConflictError` with the other caregiver's name on mismatch. Decrement medication inventory atomically via `{ stockCount: { decrement: 1 } }` with a zero floor (`{ stockCount: { gt: 0 } }`), recording `stockDecremented: true` only if the dose update succeeded.
- **Rationale**: Guarantees that concurrent dose recordings cannot both succeed and medication stock cannot drop below zero or decrement twice.

### DEC-013: Secrets Scrubbing, Emergency Code Role Scoping, and Passcode Session Binding
- **Date**: 2026-11-21
- **Status**: Accepted
- **Context**: Data minimization, emergency code exposure, and credential validation boundaries.
- **Decision**: All Prisma queries including `user` must select strictly `{ id: true, name: true }`, ensuring `passwordHash`, `totpSecret`, and `passcodeHash` are never loaded or returned. `GET /api/profiles/[id]` strips `emergencyCode` for all non-OWNER callers. Removed the hardcoded fallback encryption key in `crypto.ts`, enforcing strict 32-byte hex validation. `verifyMemberPasscode` requires an authenticated session matching `membership.userId === user.id` with ACTIVE status, backed by Redis rate-limiting (5 attempts per 15 mins).
- **Rationale**: Meets strict privacy, healthcare compliance, and anti-tamper requirements specified in Goal.md.

### DEC-014: Invitations Atomicity, Fail-Closed Rate Limiting, CSRF, Audit Immutability, and AST Route Guards (Phase 1c)
- **Date**: 2026-11-22
- **Status**: Accepted
- **Context**: Authorization bypass prevention, brute-force mitigation, cross-site forgery defense, and database-level audit immutability.
- **Decision**: 
  1. Care Circle invitations reject `role: OWNER`. Acceptance is executed atomically via `invitation.updateMany({ where: { id, usedAt: null } })`. Membership remains in `INVITED` status until confirmed by an OWNER/elder via `confirmCareCircleMember`, triggering `CARE_CIRCLE:CONFIRM_MEMBERSHIP` audit log and sending notification email.
  2. Rate limiting fails closed in production with a 503 error if Redis is unreachable; in-memory fallback is strictly restricted to test/development environments.
  3. Enforced strict security headers (CSP, HSTS, X-Content-Type-Options: nosniff, X-Frame-Options: DENY, Referrer-Policy) and CSRF protection on all state-changing HTTP requests (`POST`, `PUT`, `PATCH`, `DELETE`) with origin/host verification.
  4. Shared Zod schemas in `@elder-care/core` validate all API inputs with 400 field-level plain errors. Generic 500 error handler with Pino logging masks internal errors and returns opaque `requestId`.
  5. Audit log immutability enforced at the database level via Postgres triggers rejecting `UPDATE` and `DELETE` on `"audit_logs"`, and revoking table mutation privileges from PUBLIC. Audit logs record client IP (via `x-forwarded-for`/`x-real-ip`) and user agent, auditing successful reads of health data.
  6. Route guard verification strengthened using TypeScript AST traversal to verify that every exported HTTP method directly invokes `requireProfileAccess`.
- **Rationale**: Direct compliance with Phase 1c security mandates and Section 4/8/9 of Goal.md.

### DEC-015: Real Authentication, Password Reset, Session Revocation, and Edge Middleware (Phase 2 - Corrected in Phase 8a)
- **Date**: 2026-11-22 (Corrected: 2026-11-23)
- **Status**: Accepted (Amended)
- **Context**: User onboarding, authentication lifecycle, 2FA/TOTP verification, cross-device session revocation, password reset security, and route protection.
- **Decision**:
  1. Dedicated sign-up flow (`POST /api/auth/signup`) records consent version (`v1.0`) and timestamp in the user record, hashes passwords via Argon2id, creates an initial user profile, and establishes an authenticated session.
  2. Sign-in (`POST /api/auth/signin`) supports step-up 2FA (TOTP) when enabled, verifying TOTP tokens against decrypted AES-256-GCM secrets with a drift window.
  3. Password reset uses 32-byte cryptographically secure random tokens stored strictly as SHA-256 hashes (`PasswordResetToken` table) with 1-hour expiration and Redis rate limiting (3 requests per 15 mins). Confirming a password reset resets the password and atomically invalidates all active sessions for that user across all devices.
  4. Passcode management allows setting 4-6 digit numeric PINs (Argon2id hashed) and verification bound to the authenticated user's session.
  5. Session management (`/api/auth/sessions`) lists all active sessions and allows revocation of specific sessions or all other sessions. Session cookies are configured with `httpOnly: true`, `SameSite: 'lax'`, and `secure: true` in production.
  6. Next.js Edge Middleware (`apps/web/src/middleware.ts`) protects routes (`/senior`, `/dashboard`, `/profiles/*`), redirecting unauthenticated users to `/login` while explicitly exempting emergency paths.
  7. Seed script (`packages/db/prisma/seed.ts`) guarded with `guardSeedExecution()`, failing immediately if executed under `NODE_ENV === 'production'`.
- **Correction Note (Phase 8a)**:
  - *Middleware Regex Boundary*: The original middleware regex was loose (`/^\/profiles\/[^/]+\/emergency/`), inadvertently exempting sub-paths. Corrected to exact regex `/^\/profiles\/[^/]+\/emergency$/` and `/api/emergency`.
  - *Session Storage at Rest*: Plaintext session tokens were originally stored in PostgreSQL. Corrected to store strictly SHA-256 hashed session tokens at rest with client IP and userAgent metadata.
  - *Emergency Card Architecture*: Converted from a client component to a Server Component that renders zero PHI before validating caller permissions or the emergency code.
- **Rationale**: Meets all Phase 2 requirements for robust, auditable user authentication and immediate session invalidation without token drift.

### DEC-016: Complete API Surface and AST Security Enforcement (Phase 3)
- **Date**: 2026-11-22
- **Status**: Accepted
- **Context**: Completing all core REST API endpoints required by Goal.md with input validation, CSRF verification, audit logging, and AST route-guard compliance.
- **Decision**:
  1. Care Circle Invitation (`POST /api/profiles/[id]/care-circle/invite`): Rejects OWNER role invitations, generates 7-day token, sends invitation email, returns 201 Created.
  2. Care Circle Member Confirmation (`POST /api/profiles/[id]/care-circle/confirm`): OWNER-only confirmation of pending members and scopes, audits `CARE_CIRCLE:CONFIRM_MEMBERSHIP`.
  3. Care Circle Member Removal (`DELETE /api/profiles/[id]/care-circle/[memberId]`): OWNER-only, enforces business rule rejecting removal of the last active OWNER with error, returns 204 No Content.
  4. Medication Management (`PATCH /api/profiles/[id]/medications/[medId]`, `DELETE /api/profiles/[id]/medications/[medId]`): Supports updating medication metadata, stock adjustments (audited with `MEDICATION:STOCK_ADJUSTMENT`), and soft delete via `isActive: false` (audited with `MEDICATION:DELETE`).
  5. Appointments (`POST /api/profiles/[id]/appointments`, `GET /api/profiles/[id]/appointments`): Filterable by date range, strictly hides private appointments from users lacking `view_private_items`, returns 201/200.
  6. Care Notes (`POST /api/profiles/[id]/care-notes`, `GET /api/profiles/[id]/care-notes`): Privacy-scoped notes, audited as `CARE_NOTE:CREATE` and `HEALTH_DATA:READ`.
  7. Doses Query (`GET /api/profiles/[id]/doses`): Filterable by date range and status, returns full schedule and actor metadata.
  8. Dose Correction (`POST /api/profiles/[id]/doses/[doseId]/correction`): Allows OWNER/CAREGIVER to correct recorded doses with mandatory reason, audited as `DOSE:CORRECTION`.
  9. Activity Feed (`GET /api/profiles/[id]/activity`): Unified chronological stream aggregating dose events, care notes, and appointments, respecting privacy visibility.
  10. Every exported HTTP method across all routes directly invokes `requireProfileAccess`, verified by TypeScript AST static analysis.
- **Rationale**: Full compliance with Section 4, 6, 8, 9, and Phase 3 API specifications.

### DEC-017: Background Worker Architecture, Jobs & Graceful Shutdown (Phase 4 - Corrected in Phase 8b & 8d)
- **Date**: 2026-11-22 (Corrected: 2026-11-26)
- **Status**: Accepted (Amended)
- **Context**: Reliable, scheduled, and idempotent background processing for medication dose generation, dose reminders, escalation, auto-miss transitions, stock alerts, appointment reminders, and GDPR/health data scheduled deletions.
- **Decision**:
  1. Built background worker service powered by BullMQ and Redis connection pool (`apps/worker`), packaged cleanly via `tsup` targeting Node 22 ESM (`dist/index.js`).
  2. Implemented key asynchronous job processors:
     - `dose-generation`: Generates daily scheduled doses idempotently using composite keys (`profileId:medicationId:date`).
     - `dose-reminders`: Evaluates quiet hours, notification channels (email/push/SMS), and escalates missed doses to primary caregivers.
     - `auto-miss`: Bounded batch scanner (`take: 100`) executing atomic conditional state transitions (`updateMany({ where: { status: { in: ['PENDING', 'SNOOZED'] } } })`) to mark expired doses as `MISSED` with explicit `DoseEventAction` tracking.
     - `appointment-reminders`: Evaluates multi-window reminder offsets (7 days, 24 hours, 2 hours), tracks deduplicated alerts via `referenceKey`, and dispatches emails respecting privacy settings.
     - `scheduled-deletion`: Enforces data lifecycle deletion for profiles where `deletionRequestedAt <= now - 30 days`, cascades profile deletion, and records `DATA:DELETE` audit event.
  3. Worker registers repeat cron schedules and implements robust graceful shutdown on `SIGTERM` and `SIGINT`, awaiting job completion via `worker.close()` and closing the Redis connection cleanly before exiting.
- **Correction Note (Phase 8b & 8d)**:
  - *Quiet Hours Deferral*: Dose reminders scheduled during quiet hours (22:00–06:30) were originally dropped; corrected in Phase 8d to defer to 06:30 local release.
  - *Missed-Dose Alerts*: `auto-miss` job originally marked doses missed without emailing the elder; corrected to dispatch `MissedDoseEmail` (`DOSE_MISSED`) to the elder upon grace expiration.
  - *Due-Now & Leave-By Alerts*: Added `DoseDueNowEmail` at scheduled dose time and travel-aware appointment alerts (`startsAt - travelMinutes`).
  - *Notification Retries with Backoff*: Created `processNotificationRetries` retrying failed notifications with exponential backoff (up to 3 attempts).
  - *Unique-Key Concurrency Race*: Handled Prisma `P2002` violations in `processLowStockAlerts` to prevent worker crash races on concurrent execution.
  - *Audit Log FK Decoupling*: Dropped foreign key constraints between `care_profiles` and `audit_logs` so cascade profile deletion preserves immutable audit trails.
- **Rationale**: Fulfills Phase 4 mandates and Sections 5, 8, 10, and 13 of Goal.md.

### DEC-018: Interactive Web UI Wiring, Offline Queue, and Passcode Exit Gate (Phase 5)
- **Date**: 2026-11-22
- **Status**: Accepted
- **Context**: Replacing static mockups with real data-bound interactions in Senior Mode and the Caregiver Dashboard.
- **Decision**:
  1. Senior Mode (`apps/web/src/app/senior/page.tsx`):
     - Fetches active profile and doses for today from real endpoints (`/api/auth/me` and `/api/profiles/[id]/doses`).
     - Implements 3-tap action: `TAKE` (decrements stock, transitions to TAKEN), `SNOOZE` (increments snooze count), and `SKIP` (prompts mandatory reason, transitions to SKIPPED).
     - Protects exit to Caregiver Dashboard via Passcode verification modal against `POST /api/auth/passcode`.
     - Detects offline connectivity (`navigator.onLine`), presents prominent warning banner, saves pending actions to local queue, and automatically synchronizes when connection returns.
     - Live screen reader updates announced via `aria-live="polite"` and `aria-live="assertive"`.
  2. Caregiver Dashboard (`apps/web/src/app/dashboard/page.tsx`):
     - Displays real adherence score using `@elder-care/core` calculation (`calculateAdherence`).
     - Detects low stock items with visual warning banner and "View Stock" shortcut.
     - Fully wired modal forms for adding medications, updating stock count, scheduling appointments, writing care notes, inviting caregivers, and confirming pending members.
     - Enforces emergency code privacy: displayed strictly for role OWNER; masked with a security note for other roles.
- **Rationale**: Eliminates all UI stubs and delivers fully interactive, accessible, and resilient client interfaces adhering to Section 7 & 13 of Goal.md.

### DEC-019: Data Lifecycle: JSON/CSV Export, 30-Day Grace Deletion, and Worker Purge (Phase 6)
- **Date**: 2026-11-22
- **Status**: Accepted
- **Context**: GDPR and Indian DPDP 2023 compliance for complete personal data export and self-service account deletion with grace periods.
- **Decision**:
  1. Complete export endpoint (`GET /api/profiles/[id]/export`) supporting both JSON and CSV formats via `?format=csv|json`. Requires `manage_medications` scope or role `OWNER`. Audited as `DATA:EXPORT`. Strips passwords, passcodes, and secrets.
  2. Scheduled deletion flow (`POST /api/profiles/[id]/delete`) sets a 30-day grace period timestamp (`deletionRequestedAt`), audited as `PROFILE:DELETE_REQUESTED`.
  3. Deletion cancellation (`DELETE /api/profiles/[id]/delete`) allows the OWNER to reverse scheduled deletion at any time during the 30-day grace period, clearing `deletionRequestedAt`.
  4. Background worker job (`scheduled-deletion.job.ts`) continuously purges profiles whose grace period has expired, writing a final `DATA:DELETE` audit event before permanent cascade delete.
- **Rationale**: Guarantees full data sovereignty, data portability, and right-to-be-forgotten compliance without accidental data loss.

### DEC-020: Playwright E2E Axe Testing and Real Database CI Environment (Phase 7)
- **Date**: 2026-11-22
- **Status**: Accepted
- **Context**: End-to-end verification, WCAG 2.2 AA accessibility compliance, and real database concurrency testing.
- **Decision**:
  1. Playwright test suite (`apps/web/e2e/accessibility.spec.ts`) runs automated axe accessibility audits against `/senior`, `/dashboard`, and `/login`, asserting 0 serious or critical accessibility violations across WCAG 2.1 and WCAG 2.2 AA rules.
  2. Real database and Redis service containers are run in GitHub Actions CI workflow, executing real concurrency assertions, auth lifecycle, and database migrations.
  3. Local test environment without Docker gracefully skips live DB concurrency tests while keeping unit and mock verification strictly green.
- **Rationale**: Adheres to the core ground rule: "Evidence over claims". Every test and status entry reflects real executed commands.

### DEC-021: Leaks and Authorization Hardening (Phase 8a)
- **Date**: 2026-11-23
- **Status**: Accepted
- **Context**: Closing credential leakage vectors, enforcing OWNER export restrictions with 15-minute signed links, preventing CSV formula injection, securing passcodes and auth endpoints with CSRF, protecting emergency cards as server components, and hashing sessions at rest.
- **Decision**:
  1. Explicit selects applied to all membership, authorMembership, and actions queries; secrets (`passwordHash`, `passcodeHash`, `totpSecret`, `tokenHash`) never appear in API responses.
  2. Data export restricted strictly to OWNER, requiring a 15-minute HMAC-signed expiring link, and escaping spreadsheet formula injection characters (`=`, `+`, `-`, `@`, `\t`, `\r`).
  3. CSRF checks enforced on all state-changing `/api/auth/*` routes; passcode updates restricted to profile OWNER or the membership's own user with Zod validation.
  4. Client IP anonymization uses HMAC-SHA256 keyed with server secret (`AUDIT_HMAC_SECRET`), truncated to 16 characters.
  5. Emergency card refactored to a Server Component with real DB queries, strict permission check (`view_medications` or emergency code), exact regex middleware exemption, and no PHI leakage on failure.
  6. Session tokens stored strictly as SHA-256 hashes at rest in PostgreSQL, capturing `ip` and `userAgent`.
- **Rationale**: Direct compliance with Phase 8a audit corrections.

### DEC-023: Rate Limiter Infrastructure 503 vs 429 Differentiation, Real Redis Recovery, and Bounded Scheduled Deletion Hardening (Phase 8b-fix)
- **Date**: 2026-11-25
- **Status**: Accepted
- **Context**: Ensuring rate limiter errors differentiate between infrastructure downtime (503 Service Unavailable) vs user quota exhaustion (429 Too Many Requests), making Redis client resilient to connection recovery and URL changes, hardening scheduled deletion worker against partial batch failures, revoking owner sessions, defining user account soft-deletion, and enforcing hard test failure when database is required.
- **Decision**:
  1. Updated `rate-limiter.ts` to return `isDown: true` when Redis connectivity fails in production. Services (`auth-service.ts`, `care-circle-service.ts`) throw `ServiceUnavailableError` (HTTP 503) on infrastructure errors rather than `RateLimitError` (HTTP 429).
  2. Implemented route-level HTTP status code verification for `/api/auth/signin` and `/api/auth/signup`: wrong password yields 401, duplicate email yields 409, Redis down in production yields 503, and 6th consecutive failed login yields 429.
  3. Added real Redis verification testing that 1-5 attempts succeed, 6th attempt is blocked with `remaining: 0`, and key has a positive TTL in Redis. Hardened `getConnectedRedisClient` to recover after client disconnect/end events.
  4. Hardened `processScheduledDeletions`: bounded batch of `take: 50`, per-profile `try/catch` with structured Pino error logging, cascading deletion of profile, medications, doses, and memberships, deletion of owner sessions, soft-deleting owner `User.deletedAt` if no remaining active memberships or profiles exist, and preserving append-only audit logs with original `profileId`.
  5. Enforced that real database and Redis integration tests fail fast (2.5s connection timeout) and throw hard assertion errors when `REQUIRE_DB=1` or `CI=true` rather than silently skipping.
- **Rationale**: Guarantees accurate HTTP semantics, service resilience under infrastructure disruption, and complete data lifecycle cleanup without audit log corruption.

### DEC-024: End-to-End Onboarding, Care Circle Lifecycle, Password Reset, TOTP Activation, and Senior Mode Timezone (Phase 8c)
- **Date**: 2026-11-26
- **Status**: Accepted
- **Context**: Delivering complete end-to-end user workflows for onboarding, multi-profile switching, care circle invitation acceptance and elder confirmation, secure password reset, two-step TOTP verification, and Senior Mode timezone alignment.
- **Decision**:
  1. Onboarding & Multi-Profile Support: `signUpUser` creates both the `User` and their initial `CareProfile` with onboarding fields (`name`, `dateOfBirth`, `timezone`, `bloodType`, `consentVersion: 'v1.0'`) and default `OWNER` membership. Added multi-profile selector in dashboard header for accounts with multiple care circle memberships.
  2. Care Circle Lifecycle: Built `/invite/accept` page and API route (`POST /api/invite/accept`), elder confirmation modal (`POST /api/profiles/[id]/care-circle/confirm` with customizable confirmed scopes), member scope editing (`PATCH /api/profiles/[id]/care-circle/[memberId]`), profile ownership transfer (`POST /api/profiles/[id]/care-circle/transfer-ownership`), and emergency code rotation (`POST /api/profiles/[id]/emergency-code`).
  3. Password Reset Security: `requestPasswordReset` dispatches reset email via `sendEmail` with a 1-hour expiring link to `/password-reset?token=...` and strictly suppresses the raw token from responses across all environments. Built dedicated `/password-reset` page.
  4. Two-Step TOTP 2FA Activation: `enrolTotp` generates secret and `otpauth://` URI without saving to the database. 2FA is only committed and enabled in `verifyAndEnableTotp` (`POST /api/auth/totp` action `verify`) after user submits a valid 6-digit TOTP code.
  5. Senior Mode Timezone & Conflict Handling: Mapped medication details from `dose.schedule.medication`, computed day boundaries and time blocks in profile timezone (`Asia/Kolkata`), refreshed real data after actions, and handled 409 conflicts gracefully displaying the conflicting actor's name.
- **Rationale**: Completes all interactive Phase 8c end-to-end flows with real API wiring, zero mocks in web routes, and airtight authorization and data integrity.

### DEC-025: SnoozedUntil Migration, Medication Deactivation Doses Cancellation, and Correction Route Separation (Phase 8c Part 2)
- **Date**: 2026-11-26
- **Status**: Accepted
- **Context**: Accurate dose reminder re-scheduling for snoozed doses, clean cancellation of future scheduled doses when medications are deactivated or deleted, ensuring background worker scans skip inactive medications, and strictly disallowing CORRECTION actions on the general action route.
- **Decision**:
  1. Snooze & snoozedUntil Migration: Added `snoozedUntil` column (`TIMESTAMPTZ(6)`) to `DoseEvent` in `schema.prisma` and committed migration `20261123000000_add_snoozed_until`. `recordDoseAction` computes `snoozedUntil = actedAt + snoozeMinutes * 60 * 1000`. `processDoseReminders` re-sends reminders when `referenceTime >= snoozedUntil` with unique reference keys (`${id}_snooze_${count}`). Auto-miss grace period strictly measures from `scheduledAt`.
  2. Medication Deactivation & Worker Skipping: `updateMedication` (when `isActive: false`) and `deleteMedication` immediately cancel all future PENDING and SNOOZED doses (`scheduledAt >= now`) by updating their status to `SKIPPED` with note `'Cancelled: Medication deactivated'`. Background workers (`auto-miss.job.ts`, `dose-reminders.job.ts`, `critical-escalation.job.ts`, and `dose-generator.job.ts`) strictly query `medication: { isActive: true }`.
  3. Action Route Separation: Removed `CORRECTION` from `doseActionSchema` and the general action endpoint (`POST /api/profiles/[id]/doses/[doseId]/action`), rejecting any correction attempt with 400 Validation Error. Corrections are routed exclusively to `POST /api/profiles/[id]/doses/[doseId]/correction` which enforces a mandatory non-empty reason (`doseCorrectionSchema.reason.trim().min(1)`).
- **Rationale**: Mandated by Goal.md Section 6.1, 6.2, and Phase 8c correction specifications.

### DEC-026: Timezone-Safe Schedule Expansion, Worker Quiet Hours Deferral, Notification Retries, and Email Alerts (Phase 8d-1)
- **Date**: 2026-11-26
- **Status**: Accepted
- **Context**: Fixing host machine timezone distortion in `expandSchedule`, deferring quiet hours non-critical notifications to 06:30 local release without dropping them, retrying failed notifications with exponential backoff, handling unique-key races concurrently, and dispatching missed-dose, due-now, and travel-aware appointment alerts.
- **Decision**:
  1. Schedules Engine Timezone Independence: Rebuilt `expandSchedule` in `@elder-care/core/src/schedules.ts` to evaluate RRULE recurrence using normalized midday UTC calendar dates (`Date.UTC(y, m-1, d, 12, 0, 0)`), deriving exact local date strings (`YYYY-MM-DD`) and constructing target UTC timestamps directly with `fromZonedTime(`${dateStr}T${timeStr}:00`, tz)`. Eliminates host machine timezone pollution across `America/New_York`, `America/Los_Angeles`, `Australia/Sydney`, `Asia/Kolkata`, spring-forward/fall-back DST, midnight rollover (`00:00`), and leap days (`Feb 29`).
  2. Worker Quiet Hours Deferral to 06:30: `processDoseReminders` defers non-critical doses scheduled during quiet hours to 06:30 local time. The lookback scan window is expanded up to 12 hours ago so when the worker executes at 06:30, all pending doses from the preceding quiet hours are processed and dispatched instead of being dropped.
  3. Failed Notification Retries with Backoff: Created `processNotificationRetries` (`apps/worker/src/jobs/notification-retries.job.ts`) scheduled every 2 minutes. Retries failed notification logs (`attempts < 3`) with exponential backoff (attempt 1 after 2 min, attempt 2 after 10 min), capping at 3 attempts.
  4. Low-Stock Unique-Key Race: `processLowStockAlerts` wraps `notificationLog.create` in a try/catch block that intercepts Prisma `P2002` unique constraint violations, gracefully treating concurrent worker execution as an idempotent no-op.
  5. Missed-Dose, Due-Now & Travel-Aware Alerts:
     - `processAutoMissDoses` sends `MissedDoseEmail` (`DOSE_MISSED`) to the elder upon grace expiration.
     - `processDoseReminders` sends `DoseDueNowEmail` (`DOSE_DUE_NOW`) at scheduled time if dose remains PENDING.
     - `processAppointmentReminders` triggers travel-aware leave-by alerts (`APPOINTMENT_LEAVE_BY`) at `startsAt - travelMinutes`.
- **Rationale**: Mandated by Goal.md Section 6.2, 6.3, 7.2, and Phase 8d specifications.

### DEC-027: UI Modernization, Accessibility (WCAG AAA), Radix Dialogs, Adherence Analytics, Real Audit Log API & Offline Queue (Phase 8d-2)
- **Date**: 2026-11-26
- **Status**: Accepted
- **Context**: Upgrading the web interface to meet elderly accessibility requirements (root font scaling, high contrast CSS variables, scoped 48px touch targets, accessible modal replacements), providing comprehensive adherence insights (7-day, 30-day, streaks, missed dose patterns), delivering a dedicated security audit log endpoint, full internationalization (EN, ES, HI), and resilient offline queue synchronization.
- **Decision**:
  1. Accessibility & Typography: Set root `<html>` font-size dynamically for text size scaling (`normal: 16px`, `large: 18px`, `xlarge: 20px`). Replaced static Tailwind color definitions with CSS custom properties (`var(--background)`, `var(--foreground)`, `var(--primary)`, etc.) ensuring WCAG AAA (>= 7:1) contrast ratio in high-contrast mode. Scoped the 48px touch-target rule to interactive elements (`button, select, textarea, input:not([type="checkbox"]):not([type="radio"]), [role="button"], .touch-target, nav a, .btn`), preserving natural inline text link formatting.
  2. Accessible Radix Dialogs: Created `@/components/ui/dialog.tsx` utilizing `@radix-ui/react-dialog` with `ConfirmDialog`. Replaced all browser `window.confirm` calls across the application (emergency code rotation, care circle member removal) with accessible dialogs featuring focus trapping, screen-reader labels, and keyboard escape handling.
  3. Adherence Analytics & Insights: Displayed 7-day adherence %, 30-day adherence %, consecutive clean streak count (via `calculateStreak`), and deterministic missed-dose pattern insights (via `generateDeterministicInsights`) in the Care Circle Overview dashboard.
  4. Real Audit Log Endpoint & AST Guard: Implemented `GET /api/profiles/[id]/audit-logs` guarded by direct invocation of `requireProfileAccess`, restricted to OWNER/CAREGIVER roles, returning sanitized security logs and recording `AUDIT_LOG:VIEW`.
  5. Multi-Language Support (i18n): Implemented `LanguageProvider`, `LanguageSelector`, and `useTranslation` hook in `@/lib/i18n.tsx` supporting English, Spanish (`es`), and Hindi (`hi`) with automatic English fallback.
  6. Service Worker & Offline Sync: Added service worker (`apps/web/public/sw.js`) and offline queue manager (`@/lib/offline-queue.ts`) generating client action IDs (`clientActionId`) and gracefully dropping actions on HTTP 409 Conflict.
- **Rationale**: Mandated by Goal.md Section 8, 9, and Phase 8d UI/accessibility specifications.

### DEC-028: Infrastructure Hardening, Dockerfile Runner pnpm, Strict Nonce CSP, and Playwright Seeded CI (Phase 8d-3)
- **Date**: 2026-11-26
- **Status**: Accepted
- **Context**: Production container images, script security policies without `unsafe-eval`, rigorous CI drift checking, and real authenticated Playwright E2E verification.
- **Decision**:
  1. Dockerfile Runner Stages: Both `apps/web/Dockerfile` and `apps/worker/Dockerfile` runner stages inherit from `base` (`FROM base AS runner`), ensuring that corepack-managed `pnpm` is available in runner environments. In `apps/worker/Dockerfile`, the runner directly executes `node apps/worker/dist/index.js` with copies of node_modules, generated Prisma client, and binary engines. In `apps/worker/tsup.config.ts`, `@prisma/client` and `.prisma/client` are explicitly marked external.
  2. Strict Content Security Policy: Completely removed `'unsafe-eval'` from `next.config.ts` security headers. Configured per-request cryptographic nonces (`crypto.randomUUID()`) in Edge Middleware (`apps/web/src/middleware.ts`) forwarded via `x-nonce`.
  3. CI Pipeline Hardening: Enforced `prisma migrate diff --exit-code` in `.github/workflows/ci.yml` so any migration drift immediately fails CI. Added dependency vulnerability audit with `pnpm audit --audit-level=high` (0 high/critical vulnerabilities). Added automated database seeding (`pnpm db:seed`) and Playwright E2E execution (`pnpm test:e2e`) on the live PostgreSQL and Redis stack.
  4. Playwright E2E Suite Rewrite: Rewrote all E2E specs in `apps/web/e2e/` (`accessibility.spec.ts`, `dose-flow.spec.ts`, `care-circle-permissions.spec.ts`) to authenticate first via `/login` and `/api/auth/signin` before asserting real application states on `/senior` and `/dashboard`. Corrected heading and text assertions (such as `Today's Medicines`, `EMERGENCY MEDICAL INFORMATION`, and status announcements). Ran automated axe accessibility audits verifying 0 critical or serious violations.
- **Rationale**: Fulfills Phase 8d-3 mandates, Section 3, 8, 9, and 13 of Goal.md.

---

## Dated Phase 8 Changelog

### 2026-11-23 — Phase 8a: Leaks and Authorization Hardening
- Stripped all secrets (`passwordHash`, `passcodeHash`, `totpSecret`, `tokenHash`, session tokens) across every API route with explicit Prisma `select` clauses.
- Gated `/api/auth/passcode` behind caller profile OWNER or self-user checks with Zod validation and CSRF protection.
- Enforced 15-minute expiring HMAC signed links on export with CSV formula escaping (`=`, `+`, `-`, `@`, `\t`, `\r`).
- Gated appointment and medication names in reminder/low-stock emails behind `emailShowsMedicineNames` privacy flag and HTML-escaped all text.
- Converted emergency card to a Server Component with zero PHI returned on authorization failure; fixed middleware regex to `/^\/profiles\/[^/]+\/emergency$/`.
- SHA-256 hashed session tokens at rest in PostgreSQL, capturing client IP and user agent.
- HMAC-keyed client IP anonymization with server secret (`AUDIT_HMAC_SECRET`).

### 2026-11-24 — Phase 8b: Deletion and Errors
- Dropped FK constraint between `care_profiles` and `audit_logs` (`20261122030000_audit_log_drop_fk`), preventing cascade update errors on append-only audit trigger.
- Computed hard-delete date as `deletionRequestedAt + 30 days`; added OWNER deletion cancellation button and banner.
- Replaced plain `throw new Error(...)` across all domain services with typed errors (`ValidationError`, `AuthError`, `ConflictError`, `RateLimitError`, `ServiceUnavailableError`).
- Refactored rate limiter to connect eagerly and use atomic Lua script for `INCR` + `EXPIRE`.

### 2026-11-25 — Phase 8b-Fix: Rate Limiter Infrastructure Differentiation & Scheduled Deletions Hardening
- Differentiated infrastructure downtime (HTTP 503) from quota exhaustion (HTTP 429) in rate limiter.
- Added route-level error mapping tests: wrong password (401), duplicate email (409), Redis down (503), 6th failed login (429).
- Hardened Redis recovery on client reconnection and URL switches.
- Hardened `processScheduledDeletions` with bounded batches (`take: 50`), per-profile try/catch, session revocation, and owner account soft-deletion.
- Enforced hard test failures when `REQUIRE_DB=1` or `CI=true` and database is unreachable.

### 2026-11-26 — Phase 8c: End-to-End Flows (Part 1 & Part 2)
- Added user onboarding during signup (`name`, `dateOfBirth`, `timezone`, `bloodType`, `consentVersion: 'v1.0'`) and multi-profile switcher.
- Built `/invite/accept` page and API, elder confirmation modal, member scope editing, ownership transfer, and emergency code rotation.
- Built secure password reset flow with email notification, 1-hour expiry, rate limiting, and zero token leakage in API responses.
- Implemented two-step TOTP enrollment and activation.
- Added `snoozedUntil` column (`20261123000000_add_snoozed_until`) and reminder rescheduling while measuring auto-miss grace from `scheduledAt`.
- Deactivating medications cancels all future scheduled doses; background workers skip inactive medicines.
- Removed `CORRECTION` from general action route; enforced mandatory non-empty reason on dedicated correction endpoint.

### 2026-11-26 — Phase 8d-1: Timezones, Worker Notifications & Email Alerts
- Rebuilt `expandSchedule` in `@elder-care/core` using normalized UTC calendar dates and `fromZonedTime`, eliminating host machine timezone pollution across all timezones, DST transitions, midnight rollovers, and leap days.
- Deferred quiet hours doses to 06:30 local time release (no dropped notifications).
- Implemented `notification-retries.job.ts` with exponential backoff for failed notifications.
- Intercepted Prisma `P2002` unique constraint violations in `low-stock.job.ts` to prevent worker crash races.
- Implemented `MissedDoseEmail`, `DoseDueNowEmail`, and travel-aware `AppointmentLeaveBy` alerts.

### 2026-11-26 — Phase 8d-2: UI Modernization, Accessibility & Offline
- Scaled root `<html>` font-size for text size adjustment (`16px`, `18px`, `20px`).
- Configured CSS variables for colors, ensuring WCAG AAA (>= 7:1) contrast ratios in high-contrast mode.
- Scoped 48px minimum touch target rule to interactive controls.
- Replaced all `window.confirm` calls with accessible Radix modal dialogs (`ConfirmDialog`).
- Displayed 7-day adherence %, 30-day adherence %, clean streak count, and deterministic missed-dose pattern insights.
- Implemented multi-language support (EN, ES, HI) with `<LanguageSelector />` and English fallback.
- Built real `GET /api/profiles/[id]/audit-logs` endpoint with AST route guard verification.
- Implemented Service Worker (`sw.js`) and offline queue with `clientActionId` and drop-on-409.

### 2026-11-26 — Phase 8d-3: Infra, Dockerfiles, Strict CSP & Seeded CI
- Updated Dockerfiles for web and worker to include `pnpm` in runner stages and direct node distribution execution.
- Removed `'unsafe-eval'` from CSP headers and added per-request nonces in middleware.
- Hardened CI workflow with `prisma migrate diff --exit-code`, `pnpm audit --audit-level=high` (0 high/critical vulnerabilities), database seeding, and Playwright E2E suite.
- Rewrote Playwright E2E test suite to authenticate first before scanning `/senior` and `/dashboard`, and updated real accessibility audit records in `docs/ACCESSIBILITY.md`.
- Rewrote `docs/STATUS.md` from scratch against `Goal.md §13` with concrete proving test names and commands.
