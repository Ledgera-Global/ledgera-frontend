# Ledgera Global - Engineering Directive

This file is binding on every engineer and every AI coding agent working in
`ledgera-frontend`. The visual standard is not a preference; it is part of the
product. Detailed specifications live in `docs/design-system.md`.

## What Ledgera is

Ledgera Global is financial intelligence infrastructure for operating companies
and the institutions that own them. The interface must read as permanent
economic infrastructure: financial precision, institutional authority,
operational intelligence, security, clarity, permanence.

It must not read as a consumer AI startup. No neon, no glassmorphism, no
decorative gradient washes, no glowing buttons, no animated map or globe, no
stock photography of people in meetings.

## Non-negotiable principles

1. **Visual precision.** Everything aligns to the grid. Nothing overlaps,
   clips, or drifts.
2. **Financial precision.** Every number is readable, correctly labelled, and
   contextualized. Currency, percent, percentage points, and estimates are
   never conflated.
3. **Operational precision.** Every interaction serves a decision. No control
   that does nothing.

## Design tokens are the only source of colour and spacing

All colour comes from the tokens in `app/globals.css` (`@theme`). All spacing
comes from the 4px scale. Do not introduce a hex value, an arbitrary margin, or
a radius outside 4-8px in a component.

Institutional palette:

| Token | Value | Role |
| --- | --- | --- |
| `led-forest` | `#103D32` | Primary brand identity and authority |
| `led-deep` | `#081C17` | Dark sections, navigation, dark surfaces |
| `led-capital` | `#237A57` | Primary actions, selected states, favorable movement |
| `led-ivory` | `#F7F8F5` | Main marketing background |
| `led-graphite` | `#17231F` | Primary typography |
| `led-slate` | `#586963` | Secondary typography |
| `led-line` | `#DCE3DE` | Tables, dividers, containers |
| `led-bronze` | `#A58B58` | Rare premium accent. Use sparingly. |

Financial semantics (fixed meanings, never "up is green"):

| Meaning | Token | Value |
| --- | --- | --- |
| Favorable | `led-favorable` | `#237A57` |
| Unfavorable | `led-unfavorable` | `#B42318` |
| Attention required | `led-attention` | `#B45309` |
| Informational | `led-info` | `#285D9A` |
| Unverified or unavailable | `led-unverified` | `#64736D` |

Rising cost is unfavourable. Rising receivables are unfavourable. Falling cost
is favourable. Colour expresses economic meaning and is always paired with a
text label or icon - never colour alone.

## Grid and spacing

- 12 columns desktop, 8 tablet, 4 mobile.
- Marketing max width 1320-1440px, gutters 24px, side margins 48-80px desktop
  and 16-24px mobile.
- Spacing scale: 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128.
- Section rhythm 96-128px desktop, 64-80px tablet, 48-64px mobile.
- Card padding 24-32px marketing, 20-24px financial. Gaps 16-24px.
- Buttons and inputs at least 44px tall. Sidebar rows 44-48px.
- Radius 4-8px. Hairline borders 1px.

## Layout safety

No element may unintentionally overlap, clip, or extend past another element.

- Use CSS Grid and Flexbox with `min-w-0` on flex children that hold text.
- Never place primary content with absolute positioning.
- Never hide a layout defect with `overflow: hidden`. Financial tables may use
  accessible horizontal scrolling when genuinely required.
- Never set a fixed height on a container holding dynamic text.
- Sticky or fixed navigation must never cover content; reserve the offset.

## Typography

Inter for interface, IBM Plex Mono for financial identifiers, timestamps, and
record IDs. Financial values use tabular numerals (`tabular-nums`). Comparable
columns are right-aligned. Hero 56-76px desktop / 36-44px mobile; section
headings 36-48px / 28-36px; body 16-18px; metadata 12-14px.

## Data honesty

- Every demonstration uses clearly labelled illustrative data.
- Never invent customer results, testimonials, certifications, or integration
  availability. Do not show a SOC 2 badge until certification is achieved.
- QuickBooks Online is the established live integration. Label every other
  integration by its actual status.
- Missing, stale, unavailable, and empty are distinct states and must be shown
  as such. Never substitute a number for missing data.
- A recommendation always shows: what happened, why, estimated financial
  consequence, recommended action, supporting sources, confidence and limits,
  decision owner, and resolution status. Never present a prediction as a
  guaranteed outcome.

## Accessibility

Target WCAG 2.2 AA. Semantic HTML, keyboard reachable controls, visible focus
indicators, sufficient contrast, accessible names on icon-only controls,
reduced-motion support, and usable layouts at 200% zoom with text reflow.

## Working rules

- Preserve authentication, permissions, API contracts, financial calculations,
  and database behaviour. Never widen access to make a screen work.
- Hiding a navigation item is not access control. Enforce authorization on the
  server and in data access.
- Before modifying production behaviour, state the plan and the file inventory.
- Work on a branch. Run type checking, the production build, and the browser
  checks before claiming completion. Report unresolved defects honestly.
- Do not deploy to production or touch live financial infrastructure without
  explicit approval.

## Where things live

- Tokens and global styles: `app/globals.css`
- Design system specification: `docs/design-system.md`
- Design system components: `components/lids/`
- Public site chrome and sections: `components/site/`, `components/home/`
- Navigation taxonomy: `lib/navigation/`
- Global typefaces: `app/layout.tsx`
