---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/senior/page.tsx","src/app/dashboard/page.tsx","src/app/(auth)/login/page.tsx","src/app/(auth)/signup/page.tsx","src/app/(auth)/password-reset/page.tsx","src/app/invite/accept/page.tsx","src/app/profiles/[id]/emergency/page.tsx"]
---

# ElderCare — Apothecary Ledger & Linseed Folio

## Scope & Visitor Mode
- Primary Landing (`apps/web/src/app/page.tsx`): **Persuade**
- Auth & Onboarding (`(auth)/login`, `(auth)/signup`, `(auth)/password-reset`, `invite/accept`): **Operate**
- Senior Mode (`/senior`): **Operate** (large-type household daily dose ledger, WCAG AAA High Contrast toggle, offline queue sync)
- Care Circle Dashboard (`/dashboard`): **Operate** (caregiver & elder management ledger across medicines, appointments, notes, circle permissions, audit log)
- Printable Emergency Sheet (`/profiles/[id]/emergency`): **Read** (flat-sheet pocket medical summary ready for fridge/wallet print)

## Audience, Job, Action & Proof
- **Audience:** Older adults managing multi-block daily prescriptions, family caregivers monitoring adherence by explicit consent, and emergency responders reading allergies and active medicines.
- **Visitor Job:** Understand ElderCare immediately as a dignified, consent-first household care routine, test how a morning/evening ledger works right on arrival, and step directly into Senior Check-in, Quick PIN Sign-in, or Profile Setup.
- **Primary Actions:** `Open Senior Mode`, `Sign In` (password or 4-digit Quick PIN), `Create Account`, and one-tap interactive `Mark Taken` demonstration on the opening ledger sheet.
- **Constraints:** Preserve every form ID (`#email`, `#password`, `#name`, `#dob`, `#bloodType`, `#timezone`, `#consent`), ARIA text-size/exit labels, live status announcement (`Good job! Medicine marked as taken.`), WCAG 2.2 AA & `.high-contrast` AAA overrides, strict CSP (`font-src 'self'`), and offline sync.

## Direction contract

THESIS: ElderCare refuses sterile blue Telehealth SaaS boxes and condescending rounded wellness cards in favor of an **Apothecary Ledger & Linseed Folio** — warm linseed-cream paper ruled in charcoal and deep forest-green ink so daily medicines read like a calm, trustworthy household prescription book rather than hospital software.

OWN-WORLD: Ground in warm linseed paper (`#FBF8F1`) and warm parchment ledger inset (`#F4EFE3`); primary ink in walnut charcoal (`#1E1B18`), muted slate-brown ink (`#575046`), structural rules in warm vellum hairline (`#D8CFBE`) and deep ink seam (`#2C2621`); primary commitment ink in botanical forest green (`#1B4332`); urgent missed-dose, low-stock, and medical-critical ink strictly reserved for warm terracotta/vermilion (`#B44324`). Zero decorative blurred drop shadows, zero glowing gradients, zero emoji icons, sharp 2px-4px architectural folio corners with solid ink rules and tabular numerals (`tabular-nums`).

STORY: Within three seconds of arrival, an adult child or elder sees a real ruled household ledger at work ("Ashok Kumar — Morning & Evening Ledger"), tests marking an evening dose right in the folio sheet, understands that elders own every permission and private note by default, and enters Sign In, Setup, or Senior Mode without hospital intimidation.

FIRST VIEWPORT: Top nameplate strip (`ElderCare`, direct folio links `Daily Medicines`, `Care Circle`, `Emergency Sheet`, crisp bordered `Sign In` button) separated by a full-width 1px charcoal rule. Immediately below, an asymmetric two-column open folio divided by a stitched dashed centerline rule: on the left sits the high-contrast editorial serif headline (`Daily medicines, kept in clear order for elders and their circle`), plain concise copy, and the solid forest-green `Begin Profile Setup` CTA alongside bordered `Sign In with Quick PIN`; on the right sits a ruled live interactive prescription ledger sheet (`MORNING & EVENING LEDGER` with `08:00` taken entry, interactive `20:00 Due Now [Mark Taken]` toggle row, and quiet terracotta stock warning). Below a solid dividing rule sits the horizontal two-column index (`Revocable Care-Circle Permissions` and `Printable Wallet Cards`).

FORM: **Apothecary Ledger & Linseed Folio**, ranked #1 on the ordered grounded candidate list (`IMPECCABLE'S PICK`), selected by the user over the Mid-Century Book Grid roll (`seed:f0358b0e335e5f3d`). Auth/Senior/Dashboard (`Operate`) and Emergency Card (`Read`) inherit this locked ledger world cleanly under code-led execution (`model-pick.png` serves as critique reference alongside desktop/mobile captures).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
