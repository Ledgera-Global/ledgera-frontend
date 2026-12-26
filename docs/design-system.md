# Ledgera Institutional Design System (LIDS)

Version 1.0. Tokens live in `app/globals.css` under `@theme`. Binding rules live
in `AGENTS.md`. This file is the detailed specification.

## 1. Brand identity

Studied reference points for institutional gravity, never copied: Bloomberg for
financial information hierarchy, Palantir for infrastructure authority, BlackRock
Aladdin for capital intelligence, Stripe for engineering precision. Ledgera's
identity is its own: deep institutional green on financial ivory.

## 2. Color

### 2.1 Palette

| Name | Token | Hex | Share of surface |
| --- | --- | --- | --- |
| Financial Ivory | `led-ivory` | `#F7F8F5` | 65% |
| Deep Infrastructure | `led-deep` | `#081C17` | 20% |
| Institutional Forest | `led-forest` | `#103D32` | 10% |
| Capital Green | `led-capital` | `#237A57` | 4% |
| Institutional Bronze | `led-bronze` | `#A58B58` | 1% |
| Graphite | `led-graphite` | `#17231F` | type |
| Slate | `led-slate` | `#586963` | secondary type |
| Structural Border | `led-line` | `#DCE3DE` | hairlines |
| White | `led-white` | `#FFFFFF` | cards on ivory |

`#FFFFFF` cards sit on `#F7F8F5` ivory with `#DCE3DE` borders. Dark sections use
`#081C17` with ivory type and `#DCE3DE` at low opacity for hairlines.

### 2.2 Financial semantic colors

Fixed meaning, independent of direction:

| Meaning | Token | Hex | Used for |
| --- | --- | --- | --- |
| Favorable | `led-favorable` | `#237A57` | Margin up, cash up, cost down |
| Unfavorable | `led-unfavorable` | `#B42318` | Margin down, cost up, overdue AR up |
| Attention required | `led-attention` | `#B45309` | Developing issues needing investigation |
| Informational | `led-info` | `#285D9A` | Neutral observations, sync events |
| Unverified / unavailable | `led-unverified` | `#64736D` | Missing, stale, incomplete |

Rules:
- Colour follows economic meaning. Revenue up is favourable. Callback cost up is
  unfavourable. Overtime up is unfavourable. Receivables up is unfavourable.
- Colour is never the only signal. Pair with a label or icon.
- Unverified is a state, not an error. Show it plainly.

### 2.3 Legacy token mapping

The application already used `brand-*` and `surface-*` utilities. Those tokens
are re-pointed at the institutional palette so existing screens inherit the new
identity without per-file churn:

- `brand-*` now spans institutional bronze (accent) instead of warm gold.
- `surface-50..950` now spans ivory to deep infrastructure instead of cool navy.

New work must use the `led-*` tokens. Legacy utilities remain valid for the
existing screens until they are migrated file by file.

## 3. Typography

| Role | Family | Size | Weight | Tracking |
| --- | --- | --- | --- | --- |
| Hero | Inter | 56-76px desktop, 36-44px mobile | 600 | -0.02em |
| Section heading | Inter | 36-48px desktop, 28-36px mobile | 600 | -0.015em |
| Subheading | Inter | 22-28px | 550-600 | -0.01em |
| Body | Inter | 16-18px | 400 | -0.005em |
| Metadata / label | Inter | 12-14px | 500 | 0.02em uppercase for eyebrows |
| Financial identifier | IBM Plex Mono | 12-14px | 400-500 | 0 |

Financial values always use `tabular-nums`. Comparable columns right-aligned.
Percentages, percentage-point changes, currency, and estimates carry explicit
labels. Do not truncate a critical figure; provide an inspectable full value.

## 4. Grid and spacing

Breakpoints: 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560.

| Viewport | Columns | Gutter | Side margin |
| --- | --- | --- | --- |
| < 640 | 4 | 16 | 16-20 |
| 640-1023 | 8 | 24 | 24-32 |
| >= 1024 | 12 | 24 | 48-80 |

Content max width: 1320px for editorial sections, 1440px for dense financial
tables. Spacing scale: 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128.

Defaults:
- Heading to description: 16-24px.
- Description to action: 24-32px.
- Section spacing: 96-128px desktop, 64-80px tablet, 48-64px mobile.
- Card padding: 24-32px marketing, 20-24px financial.
- Card gap: 16-24px.
- Button and input height: >= 44px.
- Table row: 48-56px, optional compact 40px.
- Radius: 4px controls, 6px cards, 8px panels. Never pill-shaped primary
  containers.
- Border: 1px hairline.

## 5. Components

### 5.1 Button
- Primary: capital green fill, ivory label, 44px min height, radius 4px.
- Secondary: transparent, 1px structural border, graphite label.
- On dark: ivory fill with deep label, or transparent with ivory border.
- Focus: 2px capital green ring with 2px offset, always visible.

### 5.2 Financial metric card
Eyebrow label (12px uppercase), value (28-36px, tabular), delta line with
semantic colour and a text label, optional footnote. Value never clips: use
`min-w-0`, allow wrap, or reduce to a smaller step - never truncate a figure.

### 5.3 Data table
Header row 12px uppercase slate on ivory; 1px structural borders between rows;
numeric columns right-aligned tabular; row height 48-56px. Horizontal scrolling
is permitted inside the table container with a visible scroll affordance. The
table never widens the page.

### 5.4 Decision panel
Anatomy, always in this order:
1. Domain label and status pill.
2. Headline: what happened, in one sentence.
3. Estimated financial impact: currency and percentage-point lines, explicitly
   labelled as estimates.
4. What happened - the observation.
5. Recommended action.
6. Supporting evidence: named source systems.
7. Confidence, limitations, owner, resolution status.
8. Standing footnote: illustrative, requires validated source data and
   management review.

### 5.5 Status pill
Text plus a 6px dot or glyph. Tones map to the five semantic colours. Neutral
tone for informational states.

### 5.6 Navigation
Public: 76px header, six categories, dropdown panels 24px padding, 44px item
height, radius 6px.

Authenticated: 64px application header, sidebar 248px expanded / 72px compact,
48px nav rows, 16px internal padding, 14-15px labels, 18-20px icons. Active
route shown with a capital green marker and a subtle fill, never a glow.

## 6. Page composition

### 6.1 Homepage sequence
1. Navigation.
2. Hero with the product as the subject and an interactive executive overview.
3. Three economic outcomes: financial control, profitability, enterprise value.
4. Product demonstration.
5. Financial intelligence.
6. Decision intelligence with an evidence trail.
7. Solutions by buyer persona.
8. Infrastructure architecture: systems of record -> normalization ->
   intelligence -> decisions -> audiences.
9. Industry intelligence.
10. Integrations, labelled by real status.
11. Security and governance, no unearned badges.
12. Implementation and demonstration request.
13. Institutional footer.

### 6.2 Application views
Every financial view states: entity, period, currency, data freshness,
reconciliation status. Provide loading, empty, error, permission-denied and
partial-data states.

## 7. Accessibility (WCAG 2.2 AA)

- Semantic landmarks: header, nav, main, section with accessible names, footer.
- Keyboard: every menu trigger is a button with `aria-expanded`; Escape closes;
  focus returns to the trigger; Tab order follows visual order.
- Focus visible on every interactive element.
- Icon-only controls carry `aria-label`.
- Charts and colour-coded values carry text equivalents.
- `prefers-reduced-motion` disables transitions.
- Text reflows at 400% zoom without horizontal scrolling of the page.

## 8. Data honesty

- Every figure in a prototype or demonstration is labelled illustrative.
- No invented customer names, results, testimonials or badges.
- Integrations: QuickBooks Online is live. Label others by real status; do not
  present planned connectors as available.
- Missing data is shown as missing. Never a zero, never a sample number.

## 9. Verification matrix

Viewports: 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560.

For every page: no page-level horizontal scroll, no overlapping primary
content, no clipped financial values, every control reachable by keyboard,
every navigation item resolves to a real route.

Automated checks live in `scripts/`. Visual inspection is required; a passing
build is not evidence that a layout is correct.
