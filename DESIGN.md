---
name: ElderCare
description: "Consent-first elderly care & medication ledger anchored in warm linseed paper, charcoal ink rules, and botanical forest green."
colors:
  forest-ink: "#1B4332"
  forest-deep: "#143326"
  forest-border: "#0F291E"
  forest-wash: "#E7F0EA"
  forest-wash-hover: "#DCE9DF"
  forest-rule: "#9BB9A7"
  ochre-warning: "#7D4A10"
  ochre-wash: "#FAF0DC"
  ochre-rule: "#D8B982"
  terracotta-urgent: "#A63A1E"
  terracotta-hover: "#8C2F17"
  terracotta-deep: "#8E2D14"
  terracotta-wash: "#FAF0EC"
  terracotta-critical: "#9E3219"
  linseed-paper: "#FBF8F1"
  folio-cream: "#FAF6EC"
  parchment-inset: "#F3EDE0"
  parchment-muted: "#EFE8D7"
  parchment-hover: "#E5DCC7"
  vellum-rule: "#D2C8B4"
  sandstone-border: "#C6BBA5"
  umber-input: "#8C806E"
  seam-dashed: "#7B7062"
  walnut-ink: "#1E1B18"
  charcoal-rule: "#2C2621"
  espresso-body: "#3D3730"
  slate-brown: "#575046"
  hc-black: "#000000"
  hc-white: "#FFFFFF"
  hc-yellow: "#FFFF00"
typography:
  display:
    fontFamily: "Georgia, 'Liberation Serif', 'Noto Serif', Cambria, 'Times New Roman', serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Georgia, 'Liberation Serif', 'Noto Serif', Cambria, 'Times New Roman', serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Georgia, 'Liberation Serif', 'Noto Serif', Cambria, 'Times New Roman', serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  body:
    fontFamily: "'Segoe UI', 'Liberation Sans', 'Noto Sans', system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "ui-monospace, 'Cascadia Mono', 'Liberation Mono', 'SFMono-Regular', monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.05em"
    fontFeature: "tnum"
rounded:
  xs: "2px"
  sm: "3px"
  md: "4px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.forest-ink}"
    textColor: "{colors.linseed-paper}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.forest-deep}"
  button-secondary:
    backgroundColor: "{colors.parchment-muted}"
    textColor: "{colors.walnut-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.parchment-hover}"
  button-outline:
    backgroundColor: "{colors.linseed-paper}"
    textColor: "{colors.walnut-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "48px"
  button-outline-hover:
    backgroundColor: "{colors.parchment-muted}"
  button-danger:
    backgroundColor: "{colors.terracotta-urgent}"
    textColor: "{colors.linseed-paper}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "48px"
  button-danger-hover:
    backgroundColor: "{colors.terracotta-hover}"
  button-senior:
    backgroundColor: "{colors.forest-ink}"
    textColor: "{colors.linseed-paper}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    padding: "16px 32px"
    height: "60px"
  badge-default:
    backgroundColor: "{colors.parchment-muted}"
    textColor: "{colors.charcoal-rule}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 10px"
  badge-success:
    backgroundColor: "{colors.forest-wash}"
    textColor: "{colors.forest-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 10px"
  badge-warning:
    backgroundColor: "{colors.ochre-wash}"
    textColor: "{colors.ochre-warning}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 10px"
  badge-critical:
    backgroundColor: "{colors.terracotta-critical}"
    textColor: "{colors.linseed-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 10px"
  card-ledger:
    backgroundColor: "{colors.folio-cream}"
    textColor: "{colors.walnut-ink}"
    rounded: "{rounded.sm}"
    padding: "24px"
  dialog-surface:
    backgroundColor: "{colors.linseed-paper}"
    textColor: "{colors.walnut-ink}"
    rounded: "{rounded.md}"
    padding: "24px"
  input-field:
    backgroundColor: "{colors.linseed-paper}"
    textColor: "{colors.walnut-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
    height: "48px"
---

# Design System: ElderCare

## Overview

**Creative North Star: "The Apothecary Ledger & Linseed Folio"**

ElderCare treats daily medication management and household care coordination like an heirloom household prescription book rather than clinical hospital software. Surfaces sit on warm linseed-cream paper ruled with horizontal 40px ledger lines, bounded by crisp charcoal ink seams and vellum hairlines. Every screen prioritizes legible hierarchy, generous breathing room, and dignified calm so older adults can confirm doses independently while family caregivers track adherence and refills at a glance.

The system deliberately rejects sterile white-and-blue SaaS card grids, pill-shaped telehealth status badges, glowing gradients, decorative drop shadows, and condescending emoji iconography. Instead, tonal paper layering and crisp 1px–2px ink rules establish structure, while botanical forest green marks commitment and consent, warm ochre signals caution or offline deferral, and terracotta vermilion stays strictly reserved for overdue critical alerts and destructive actions.

**Key Characteristics:**
- Warm linseed paper canvas (`#FBF8F1`) layered with subtle 40px ruled lines and folio cream containers (`#FAF6EC`).
- Solid charcoal (`#2C2621`) and hairline vellum (`#D2C8B4`) rules replacing blurred drop shadows on resting surfaces.
- Authoritative serif headings paired with clear system humanist sans body copy and tabular monospace timestamps.
- Scoped `48px × 48px` minimum touch targets across interactive controls, rising to `60px–64px` in Senior Mode check-in actions.
- Built-in accessibility scaling (`16px` / `18px` / `20px` root steps) and an uncompromising WCAG AAA High Contrast black/white/yellow mode.

## Colors

The ElderCare palette balances archival paper warmth with high-contrast botanical, ochre, and terracotta inks so routine schedules stay restful while critical events command immediate attention.

### Primary
- **Botanical Forest Ink** (`#1B4332`): Used for primary confirmation buttons (`Mark Taken`, `I Took This Medicine`, `Sign In`), active navigation tabs, focus-visible rings (`3px`), and consent-verified status indicators.
- **Deep Pine Ink** (`#143326`): Hover state fill for primary and senior action buttons, and high-emphasis taken-state headings.
- **Pine Border Ink** (`#0F291E`): Crisp `1px–2px` border framing solid forest-green buttons and active tab caps.
- **Sage Wash** (`#E7F0EA`) & **Sage Wash Hover** (`#DCE9DF`): Soft botanical fill for completed dose cards, active care-circle badges, and interactive toggled-taken buttons, paired with **Sage Rule** (`#9BB9A7`) borders.

### Secondary
- **Warm Ochre Ink** (`#7D4A10`): Used for snooze clock icons, warning badge copy, offline banner borders, and low-stock refill calls to action.
- **Ochre Wash** (`#FAF0DC`) & **Ochre Rule** (`#D8B982`): Background and border pair for low-stock notices, warning status chips, and offline queue banners.

### Tertiary
- **Terracotta Vermilion** (`#A63A1E`): Strictly reserved for overdue or missed dose states, refill stock warnings, destructive confirmation buttons, and skip-reason error alerts.
- **Terracotta Hover** (`#8C2F17`) & **Terracotta Deep** (`#8E2D14`): Hover fill for destructive actions and high-contrast alert text over tinted washes.
- **Terracotta Wash** (`#FAF0EC`) & **Critical Brick** (`#9E3219`): Tinted wash for missed-dose cards and inline error banners, and solid fill for `TAKE THIS NOW` critical badges and scheduled-deletion alert banners.

### Neutral
- **Linseed Paper** (`#FBF8F1`): Primary document canvas, `.ledger-paper` base surface, input fields, modal interiors, and primary/danger button ink.
- **Folio Cream** (`#FAF6EC`): Elevated paper tone for ruled ledger sheets, display control bars, and resting dose cards.
- **Parchment Inset** (`#F3EDE0`) & **Parchment Muted** (`#EFE8D7`, hover `#E5DCC7`): Header bands on ledger sheets, scrollbar tracks, secondary buttons, and segmented text-size switchers.
- **Vellum Rule** (`#D2C8B4`) & **Sandstone Border** (`#C6BBA5`): `1px` horizontal and vertical ledger row dividers, paper ruling lines, and secondary/instruction box borders.
- **Umber Input** (`#8C806E`) & **Folio Spine Dashed** (`#7B7062`): Resting text-input stroke and the vertical dashed centerline separating two-column folios.
- **Walnut Ink** (`#1E1B18`) & **Charcoal Rule** (`#2C2621`): Primary headings, body text, outer structural card borders, and header rules.
- **Espresso Body** (`#3D3730`) & **Slate Brown** (`#575046`): Supporting descriptive copy, muted timestamps, uppercase ledger labels, and input placeholders (`opacity: 1`).
- **WCAG AAA High Contrast Override** (`#000000` canvas, `#FFFFFF` text/borders, `#FFFF00` interactive controls & `4px` focus ring): Triggered via `body.high-contrast` or `html[data-high-contrast="true"]`, stripping all background washes and patterns.

### Named Rules
**The Consent & Urgency Rule.** Terracotta vermilion (`#A63A1E` / `#9E3219`) is strictly reserved for overdue critical doses, low-stock refill notices, error alerts, and destructive confirmations; routine daily actions and consent grants always use calm botanical forest ink (`#1B4332`).

**The High-Contrast Override Rule.** When High Contrast mode is active, every tonal paper gradient, 40px ruled background pattern, and subtle shadow is stripped immediately in favor of `#000000` surfaces, `#FFFFFF` text and `2px` borders, and `#FFFF00` interactive controls.

## Typography

**Display Font:** `Georgia, 'Liberation Serif', 'Noto Serif', Cambria, 'Times New Roman', serif` (system and self-hosted serif stack; external font stylesheets are disallowed under strict CSP)
**Body Font:** `'Segoe UI', 'Liberation Sans', 'Noto Sans', system-ui, -apple-system, sans-serif` (clean humanist system sans)
**Label/Mono Font:** `ui-monospace, 'Cascadia Mono', 'Liberation Mono', 'SFMono-Regular', monospace` (with `font-variant-numeric: tabular-nums`)

**Character:** The pairing contrasts warm, literary book typography for elder-facing titles and medication names against crisp, unambiguous humanist sans for instructions and aligned tabular monospace for schedules, dosages, and emergency codes.

### Hierarchy
- **Display** (`700` bold, `3rem` / `48px` desktop stepping from `2.25rem`, `1.12` line-height, `-0.015em` tracking): Landing folio hero headline (`font-editorial`).
- **Headline** (`700` bold, `1.875rem–2.25rem` / `30px–36px`, `1.2` line-height, `-0.015em` tracking): Page titles (`Today's Medicines`, `Sign In`, Care Profile headers).
- **Title** (`700` bold, `1.5rem` / `24px`, `1.25` line-height, `-0.015em` tracking): Dialog titles, medication block headings (`Morning (Breakfast)`), and folio index subheads.
- **Body** (`400` regular to `600` semibold, `1rem` / `16px` base scaling to `18px` `large` and `20px` `xlarge`, `1.55` line-height, constrained to `max-w-xl` ~`58–65ch` on narrative blocks): Dosage instructions, consent explanations, and form labels.
- **Label** (`600` semibold, `0.75rem–0.875rem` / `12px–14px`, `0.05em` uppercase tracking, `tabular-nums`): Ledger column headers, scheduled dose times (`08:00`, `20:00`), emergency codes (`EC-8492-KX`), and status badges.

### Named Rules
**The Tabular Ledger Rule.** Every clock time, medication strength, stock count, and 8-character emergency code must render in `.font-ledger-mono` with `tabular-nums` so numbers align vertically across ledger rows without jitter.

**The Self-Hosted Type Rule.** Typography relies strictly on local system and self-hosted stacks (`--font-serif`, `--font-sans`, `--font-mono`); never inject third-party font `<link>` requests that violate `font-src 'self'` CSP policy.

## Layout

ElderCare uses an open folio book spatial model anchored by full-width charcoal rules and centered single-to-two-column reading containers:
- **Container Widths:** `max-w-6xl` (`1152px`) for the landing folio and Care Circle Dashboard, `max-w-5xl` (`1024px`) for two-column authentication folios, `max-w-4xl` (`896px`) for Senior Mode, and `max-w-3xl` (`768px`) for printable Emergency Medical Sheets.
- **Open Folio Split & Spine:** Desktop (`lg`, `1024px+`) hero and sign-in pages split asymmetrically (`6/6` or `5/7` columns) across a vertical `1px dashed` seam (`#7B7062`) with generous `36px–40px` (`lg:pr-9`/`lg:pr-10`, `lg:pl-9`/`lg:pl-10`) spine padding; below `1024px` the seam disappears and columns stack vertically.
- **Ruled Rhythm & Spacing:** Sections separate with `1px` or `2px` charcoal rules (`#2C2621`) and `24px–48px` vertical rhythm, while dense ledger lists use `divide-y` `1px` vellum hairlines (`#D2C8B4`).
- **Scoped Touch Targets:** Global base CSS enforces `min-height: 48px` and `min-width: 48px` with `touch-action: manipulation` on `button`, `select`, `textarea`, `input:not([type="checkbox"]):not([type="radio"])`, `[role="button"]`, `.touch-target`, `nav a`, and `.btn`.
- **Fluid Text-Size Scaling & Print:** Selecting `normal` (`16px`), `large` (`18px`), or `xlarge` (`20px`) updates `html[data-text-size]` so all `rem`-based typography and spacing scale proportionally. Under `@media print`, `.no-print` toolbars hide, `.ledger-paper` stripes clear to `#FFFFFF`, and copy prints at `12pt`.

## Elevation & Depth

ElderCare is a **flat tonal paper system** at rest. Depth and hierarchy come from stepping between warm paper tints—Linseed Paper (`#FBF8F1`), Folio Cream (`#FAF6EC`), and Parchment Inset (`#F3EDE0`)—reinforced by crisp `1px` vellum (`#D2C8B4`) and `1px–2px` charcoal ink (`#2C2621`) borders rather than ambient card shadows.

### Shadow Vocabulary
- **Resting Surfaces** (`box-shadow: none`): Page headers, ruled ledger sheets, dose cards, banners, and buttons sit flat on the paper plane.
- **Modal Dialog Overlay** (`box-shadow: 0 12px 32px rgba(30, 27, 24, 0.2)`): Applied exclusively to `DialogContent` portals floating above a `65%` walnut charcoal scrim (`rgba(30, 27, 24, 0.65)`).

### Named Rules
**The Flat-By-Default Rule.** Cards, ledger rows, and navigation bars carry zero drop shadows at rest; elevation is reserved exclusively for modal dialogs (`0 12px 32px rgba(30, 27, 24, 0.2)`) that require immediate focus isolation.

## Shapes

Every element honors physical stationery geometry—crisp architectural corners and visible ink framing with zero soft pill capsules:
- **Corner Radii:** Strictly constrained to `2px` (segmented text-size buttons), `3px` (ledger cards, badges, inputs, alert banners, scrollbar thumbs), and `4px` (buttons, modal dialogs, primary/outline CTAs).
- **Border Hierarchy:** Structural wrappers and active modals use `1px` or `2px` solid `#2C2621` ink frames; internal ledger rows use `1px` `#D2C8B4` vellum rules; two-column folio spines use `1px dashed` `#7B7062`.
- **Ruled Paper Surface:** Top-level `.ledger-paper` containers apply a repeating `40px` vertical gradient (`39px` transparent + `1px` `rgba(210, 200, 180, 0.48)`) evoking physical ledger paper.

## Components

Every component pairs tactile ink borders with unambiguous active, hover, and `3px` focus-visible states.

### Buttons
- **Character:** Tactile, grounded paper-and-ink triggers with clear physical borders and generous hit areas.
- **Shape:** Gently squared architectural corners (`4px` radius) with `1px–2px` solid ink borders.
- **Primary:** Solid botanical forest ink (`#1B4332`) with linseed paper text (`#FBF8F1`), `#143326` / `#0F291E` border, `8px 16px` default padding (`44px` min-height, `48px` on page CTAs).
- **Hover / Focus:** Background shifts to `#143326` on hover; `:focus-visible` renders a `3px` solid `#1B4332` outline with `2px` offset (or `4px` ring with `2px` offset on Button primitive).
- **Secondary / Outline / Danger / Ghost / Senior:**
  - *Secondary:* `#EFE8D7` fill, `#1E1B18` text, `1px` `#C6BBA5` border, `#E5DCC7` hover.
  - *Outline:* `#FBF8F1` fill, `#1E1B18` text, `1px` `#2C2621` ink border, `#EFE8D7` hover.
  - *Danger:* `#A63A1E` fill, `#FBF8F1` text, `1px` `#822B14` border, `#8C2F17` hover.
  - *Ghost:* Transparent fill, `#1E1B18` text, `#EFE8D7` hover.
  - *Senior (`senior` / `senior-xl`):* `#1B4332` fill, `2px` `#0F291E` border, `20px` bold text, `60px` (`h-16`) minimum height, subtle `active:scale-[0.99]` press feedback.

### Chips & Badges
- **Character:** Crisp apothecary ledger stamps rather than soft rounded pills.
- **Style:** `3px` radius, `2px 10px` padding (`px-2.5 py-0.5`), `12px` semibold tracking-wide text, `1px` solid border matching each semantic tint (`default`: `#EFE9DA` / `#2C2621` / `#C9BFA9`; `success`: `#E7F0EA` / `#1B4332` / `#9BB9A7`; `warning`: `#FAF0DC` / `#7D4A10` / `#D8B982`; `danger`: `#F9E6E0` / `#9E3219` / `#DDA696`; `critical`: `#9E3219` / `#FBF8F1` / `#73210E` bold; `outline`: transparent / `#1E1B18` / `#575046`).
- **State:** Static semantic labels indicating role, stock alert, offline queue count, or `TAKE THIS NOW` urgency.

### Ledger Cards & Modals
- **Corner Style:** `3px` radius on ledger cards and `DoseCard` entries; `4px` radius on `DialogContent`.
- **Background:** Folio cream (`#FAF6EC`) for resting cards, `#F3EDE0` for ledger header bands, and `#FBF8F1` for modal interiors. State-coded `DoseCard` entries shift background to `#E7F0EA` (taken), `#EFE9DC` (skipped), or `#FAF0EC` (missed).
- **Shadow Strategy:** Flat (`none`) on all cards; `0 12px 32px rgba(30, 27, 24, 0.2)` strictly on `DialogContent` over a `65%` `#1E1B18` backdrop.
- **Border:** `1px` `#2C2621` on standard ledger sheets; `2px` `#2C2621` on focused `Next Dose` cards, profile header folios, and modal dialogs; semantic borders (`#84A792`, `#C6BBA5`, `#A63A1E`) on dose states.
- **Internal Padding:** `16px` (`p-4`) on header bands and compact slips; `20px–24px` (`p-5` / `p-6`) on cards and dialogs; `32px` (`sm:p-8`) on focused dose panels.

### Inputs / Fields
- **Style:** `1px` `#8C806E` umber border, `#FBF8F1` linseed fill, `3px` radius, `12px 16px` padding, `48px` min-height (`56px` on large numeric PIN fields), and full-opacity `#575046` placeholders.
- **Focus:** Border shifts cleanly to `#1B4332` paired with the global `3px solid #1B4332` focus-visible outline (`2px` offset).
- **Error / Disabled:** Inline alert boxes (`#FAF0EC` fill, `1px` `#A63A1E` border, `#8E2D14` semibold copy) precede forms; disabled controls drop to `opacity: 0.5` with `pointer-events: none`.

### Navigation & Display Bar
- **Top Nameplate & Dashboard Tabs:** Full-width `#FBF8F1` header framed by a `1px` `#2C2621` bottom rule (`80px` height on landing), pairing the serif `ElderCare` wordmark with `48px`-tall links (`hover:text-[#1B4332] hover:underline underline-offset-4`). Dashboard tabs sit along a `2px` `#2C2621` baseline with `3px` top-rounded tabs (`#1B4332` active fill, transparent resting fill with `#EFE8D7` hover).
- **Senior Display Settings Bar:** Contained `#FAF6EC` bar (`1px` `#2C2621` border, `3px` radius) housing the `A / A+ / A++` segmented text-size group (`#EFE8D7` track, `#1B4332` active chip, `2px` radius), `High Contrast` toggle, `LanguageSelector` (`en` / `es` / `hi`), and PIN-protected `Exit Mode` trigger.

### Signature Component: Ruled Medication Folio Ledger
Used on the opening folio (`LandingFolioLedger`), this component displays a patient schedule inside a `1px` `#2C2621` framed `#FAF6EC` sheet topped by a `#F3EDE0` uppercase monospace header band. Beneath it, `1px` `#D2C8B4` horizontal dividers separate rows structured into a fixed `76px` monospace left rail (time or category label separated by a `1px` vertical vellum rule), medication instruction column, and right-aligned `48px`-tall interactive `Mark Taken` toggle (`#1B4332` pending vs. `#E7F0EA` taken state) followed by quiet terracotta refill stock and privacy scope rows.

## Do's and Don'ts

### Do:
- **Do** anchor every page on warm linseed paper (`#FBF8F1`) and folio cream (`#FAF6EC`) containers separated by crisp `1px–2px` charcoal (`#2C2621`) and vellum (`#D2C8B4`) rules.
- **Do** maintain at least `48px × 48px` hit targets on all interactive buttons, links, selects, and text inputs (`60px–64px` for Senior Mode primary dose buttons).
- **Do** format every schedule time, dosage strength, stock count, and emergency code with `.font-ledger-mono` and `tabular-nums`.
- **Do** ensure WCAG 2.2 AA contrast (`>= 4.5:1` body text, `>= 3:1` large text) at all three text-size steps (`16px`, `18px`, `20px`) and preserve full `.high-contrast` (`#000000` / `#FFFFFF` / `#FFFF00`) overrides.
- **Do** keep `3px` (`#1B4332`) focus-visible outlines intact and respect `prefers-reduced-motion: reduce` by collapsing animation/transition durations to `0.01ms`.

### Don't:
- **Don't** introduce sterile blue telehealth accents, pill-shaped (`9999px`) badges or buttons, glowing gradients, or ambient drop shadows on resting cards.
- **Don't** use emojis as UI status indicators or medication badges; use crisp Lucide stroke icons paired with plain-language labels.
- **Don't** use terracotta vermilion (`#A63A1E` / `#9E3219`) for routine navigation or primary consent actions—reserve it strictly for urgent missed doses, stock warnings, errors, and destructive confirmations.
- **Don't** load external font stylesheets (such as Google Fonts) or inline-style overrides that bypass `data-text-size` scaling or strict CSP (`font-src 'self'`).
- **Don't** omit visible `48px`-minimum touch bounds or readable `opacity: 1` `#575046` placeholders on form inputs.
