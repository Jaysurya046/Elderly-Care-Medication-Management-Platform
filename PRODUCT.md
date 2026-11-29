# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **Older Adults (Owners / Elders):** People managing daily multi-time-block medicine schedules (Morning, Afternoon, Evening, Bedtime), often on shared kitchen tablets or personal phones, needing clear typography, large touch targets, high-contrast support, and Web Speech read-aloud.
2. **Family Members & Primary Caregivers:** Relatives and caregivers coordinating refills, doctor appointments, care notes, and adherence alerts remotely via the Care Circle Dashboard.
3. **Emergency Responders & Clinic Staff:** First responders or doctors viewing critical allergies, blood type, chronic conditions, active medications, and emergency contacts via printable 8-character emergency codes without requiring full account login.

## Product Purpose

Help older adults manage daily medications, doctor appointments, and care routines independently and safely, while keeping family and caregivers informed through consent-based, instantly revocable access. Success means an elder can sign in, unlock via passcode, and log a dose in under three taps; caregivers spot missed critical doses or low stock immediately; and privacy boundaries hold on every request.

## Positioning

Consent-first household care coordination: the elder owns their Care Profile, approves every care-circle invitation and permission scope explicitly, can revoke access on the very next request, hides private notes/appointments per member, and keeps reminder emails free of medicine names by default.

## Operating Context

- Daily medication rituals anchored to mealtime/sleep blocks in the elder's local IANA timezone (default `Asia/Kolkata`, DST-safe).
- Offline-resilient PWA support in Senior Mode (`sw.js` shell caching + idempotent offline dose queue with `clientActionId` and drop-on-409 conflict handling).
- Printable physical Emergency Medical Card kept in a wallet, refrigerator, or bedside.
- Separate background BullMQ worker for reminders, auto-miss transitions, quiet-hour deferral (`22:00–06:30`), critical escalations, and scheduled account purges.

## Capabilities and Constraints

- **Preserved Functional Stack:** Next.js 15 App Router, React 19, TypeScript (strict), Tailwind CSS, Radix UI (`@radix-ui/react-dialog`, `@radix-ui/react-tabs`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-slot`), Lucide icons, PostgreSQL + Prisma, Redis + BullMQ.
- **Security & CSP:** Strict `Content-Security-Policy` (`script-src 'self' 'unsafe-inline'`, no `'unsafe-eval'`, self-hosted/system fonts only — no external `fonts.googleapis.com` stylesheet links), CSRF origin checks, append-only `AuditLog`, and `requireProfileAccess` guards on every profile endpoint.
- **No Medical Advice:** Software never recommends, alters, or diagnoses dosages; all schedules are human-confirmed.
- **Preserved E2E & Accessibility Contracts:** Must preserve existing form IDs (`#email`, `#password`), headings (`Today's Medicines`, `EMERGENCY MEDICAL INFORMATION`), ARIA labels containing visible button text (`A Standard text size`, `A+ Large text size`, `A++ Extra large text size`, `Exit Mode to Dashboard (PIN required)`), status announcement text (`Good job! Medicine marked as taken.`), and passing WCAG 2.2 AA (`@axe-core/playwright`) across all pages and High-Contrast Mode.

## Product Principles

1. **Elder Sovereignty & Privacy by Default:** Every grant, private note, private appointment, and email visibility toggle belongs to the elder.
2. **Dignified Clarity Over Patronizing Cutesiness:** Warm, legible household utility designed for older adults — large touch targets and calm hierarchy without clinical sterility or childish cartoons.
3. **Calm Urgency Hierarchy:** Routine daily schedules read peacefully; only overdue/critical doses, low stock, and emergency cards claim urgent visual weight.
4. **Honest Resilience:** Offline queues, conflict notices ("Already recorded by..."), and audit trails surface clear, factual states without silent failure.

## Accessibility & Inclusion

- Target **WCAG 2.2 AA** across every route (`>= 4.5:1` body text contrast, `>= 3:1` large text, zero `label-content-name-mismatch`, visible focus rings).
- Interactive touch targets scoped cleanly at `>= 48px × 48px` (`button`, `select`, `textarea`, `input:not([type="checkbox"]):not([type="radio"])`, `[role="button"]`).
- Working **Text Size Scaling** (`normal` 16px, `large` 18px, `xlarge` 20px via `data-text-size` / `.text-large` / `.text-xlarge`), **High Contrast Mode** (`body.high-contrast` / `data-high-contrast="true"` WCAG AAA black/white/yellow), and `prefers-reduced-motion`.
- Multi-language support (`en`, `es`, `hi`) via `LanguageProvider` / `LanguageSelector` with English fallback.
