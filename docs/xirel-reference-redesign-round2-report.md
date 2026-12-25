# XIREL — Reference-Accurate Redesign, Round 2

**Reference recordings are the specification.** Video 1 (storefront) and video 2 (admin) were
decoded frame by frame into `docs/reference-specification.md` before any code was touched.
This report records what was built against that specification, what was verified with real
browser screenshots, what is still different, and the exact gate results.

Branch: `arena/db570b88-dodox-funiture` · base `bb811a2` · **not merged**, not deployed.

---

## 1. Locked design decisions (user-confirmed)

| Question | Answer | Effect |
| --- | --- | --- |
| Admin surfaces | **Light admin (video wins)** | Light-gray canvas, white sidebar/cards, dark text, coloured data accents — video 2 exactly, not the previous round's warm ivory |
| Storefront surfaces | **Light base + dark bands (faithful to video)** | White/ivory page with the reference's charcoal bands: black marquee below hero, dark featured band, dark proof band, dark footer |

---

## 2. Phase A — Reference audit (complete)

`docs/reference-specification.md` — eight columns per row (timestamp, component, layout &
sizing, typography & spacing, colours & surfaces, animation & behaviour, existing Xirel
component, required change) for storefront hero/header/nav, section order, product cards,
image ratios, type scale, transitions, dashboard overview/nav, reports, inventory + PO,
orders tables and responsive behaviour. Two brief-vs-frame contradictions were resolved by
the answers above rather than by guesswork.

---

## 3. Phase B — Design foundation

- `app/globals.css`: neutral `:root` sidebar/admin/chart tokens
  (`#f7f7f8 / #f4f4f5 / #ececee`, fg `#1c1d1f / #3f3f46 / #6a6e76`, `--chart-1 #6d5bd0`).
- `.admin-scope` — unconditional light scope applied at the admin shell root, so admin is
  light in both themes while the storefront keeps its warm tokens.
- `.band-dark` — light-on-espresso token set used by the dark storefront bands.
- `tests/sidebar-theme.test.ts` re-pinned to the neutral light palette (3/3 pass, contrast
  assertion kept).

---

## 4. Phase C — Storefront (matches video 1's structure)

| Reference beat | Implementation |
| --- | --- |
| Hero: wordmark, short headline, **one** sentence, **one** CTA | `components/home/hero.tsx` — eyebrow chip and secondary CTA removed, copy cut to a single sentence in EN/FR/SW |
| Black marquee **below** the hero, homepage only | Marquee removed from the site-wide layout, mounted once in `app/page.tsx` under `<Hero />` |
| Borderless category cards with real price ranges | `curated-spaces.tsx` aggregates published products per category and passes `formatRwf(min) – formatRwf(max)`; `category-carousel.tsx` renders borderless cards with the range line |
| Dark "best sellers" band | `featured-products.tsx` rebuilt as an espresso band. Title is **"Best sellers" only when real confirmed-order data exists** (`getMostRequestedProductsFromDb`, ranked by `sum(orderItems.quantity)` over confirmed statuses); otherwise the honest fallback "Featured pieces" from admin-featured products |
| Dark proof strip before the showroom | New `components/home/proof-strip.tsx` — four real facts (white-glove delivery, built in the atelier, Miduha Center showroom, bespoke commissions). No invented numbers, hours or ratings |
| Section rhythm | Hero → Marquee → Shop by room → Featured (dark) → Materials → Atelier promo (dark) → Journal → Proof (dark) → Showroom → Footer |
| Header | Nav items no longer wrap at 1440 (`whitespace-nowrap`, tighter `gap` under `2xl`) |

---

## 5. Phase D — Admin (light system, video 2)

**Shell** (`components/admin/admin-shell.tsx`)
- ⌘K / Ctrl+K now focuses the global search, with a visible `⌘K` kbd hint.
- Morphing nav indicator hardened: it lands without a slide on first paint (no long
  transition from the top of the nav), ignores pre-layout measurements, and re-measures
  across the hydration/font window and on nav reflow.

**Dashboard** (`app/admin/(dashboard)/page.tsx`) rebuilt around the reference anatomy
- Greeting header: "Good afternoon, {first name}" + `role · date` meta, two actions.
- KPI row: white cards, tinted icon chip, big figure, real subtext. The confirmed-value
  card shows a **real** 7-day-vs-previous-7-day delta chip, computed from the same series
  the chart renders — and only when a prior period exists (current seed data has none, so
  no chip is shown rather than a fabricated one).
- Main column: Revenue trend (14-day continuous frame, pending vs confirmed dual series —
  the axis is padded with true zero days, never estimates) + Recent order requests.
- Right rail: Stock insight (amber), Needs attention (queue volumes with counts),
  Top confirmed pieces (unit bars).
- All visibility gating (`orders.read`, `products.read`, `inventory.manage`,
  `customers.read`, `enquiries.manage`) and every data field preserved.

**Orders** (`app/admin/(dashboard)/orders/page.tsx`)
- Status tab pills with **real counts** (computed from the same API under the active
  search/date window, zeros included).
- Detail **drawer**: clicking a reference opens a right-hand panel fetched from
  `GET /api/admin/orders/[id]` — badges, line items, subtotal/delivery/grand total,
  delivery address, workflow history, private notes, and "Open full record" to the existing
  full page. Escape closes; the full route still works for deep links.

**Products** — publish-state filter chips with real counts (All / Published / Draft /
Archived) replace the status dropdown, alongside the existing search and category /
availability selects.

**Inventory / Reports / Media and every other admin route** — shared components were
tightened so the routes read as one system: `AdminPageHeader` compacted (small uppercase
eyebrow, 24–27px display title, 13px description), section headings normalised to
14px semibold, `MetricCard` given the reference's icon-chip anatomy, and **one** active-pill
treatment (`adminTabClass` / `adminFilterPillClass`) — near-black fill, rounded for filter
pills, square for section tabs.

---

## 6. Phase E — Motion

- `slidePill` lead 0.36 / trail 0.55 character kept on the nav indicator.
- Reveal contract rewritten: content is **visible by default**; only off-screen sections
  are "armed" and then revealed on entry with fade + 6px blur + 18px rise over 0.55s,
  staggered by `--reveal-delay` (45ms steps). KPI cards and dashboard panels use the
  stagger; a MutationObserver binds late-mounted nodes, so hydration repairs can never
  strand content invisible. Reduced-motion reveals everything immediately.
- KPI figures count up (0.95s, power3.out) via the existing `CountUp`.
- Drawer enters with the existing `slide-in-right` (0.32s, cubic-bezier(0.22,1,0.36,1)).
- Bars grow once (`grow-bar`, 0.6s) with the dual-series delay retained.

---

## 7. Phase F — Visual verification (real screenshots, desktop/tablet/mobile)

Captured from the built worker bundle (`npm run cf:build` + `npm run cf:preview`, :8787) with
puppeteer-core + headless Chromium, after scrolling the page so every reveal had fired.
Screenshots live in `qa-shots/phase-d/` (git-ignored, as in previous rounds).

| Screenshot | What it verifies |
| --- | --- |
| `home-1440.png`, `home-1440-fold.png` | hero = wordmark + headline + one sentence + one CTA, black marquee below hero, borderless category cards with RWF ranges, dark featured band, proof band, dark footer |
| `home-768.png`, `home-390.png` | tablet/mobile translation: 2-up and 1-up rails, stacked hero, no horizontal overflow |
| `admin-dashboard-fold.png`, `admin-dashboard-1440.png` | greeting header, KPI chips + figures, 14-column revenue frame, right rail, compact table with all columns visible |
| `admin-orders-1440.png`, `admin-orders-drawer.png` | status pills with counts, drawer contents, Escape close |
| `admin-products-1440.png` | publish-state chips + counts, struck compare prices, availability badges |
| `admin-inventory-1440.png` | KPI chips, section tabs, stock filters, Stock Health legend |
| `admin-reports-1440.png` | KPI row, workflow bars, most-requested pieces, reach cards |
| `admin-dashboard-768.png`, `admin-dashboard-390.png` | admin tablet/mobile with all panels rendered |

Measured in-browser (not asserted from source): nav pill top == active item top on every
route (108/108 dashboard, 145/145 reports, 260/260 products); 28 chart bars rendered;
10/10 dashboard reveal nodes revealed; drawer closes on Escape; 10 archive/product pills
uniformly `rgb(28, 29, 31)` when active.

---

## 8. Routes redesigned

Storefront: `/` (hero, marquee, categories, featured band, proof strip, showroom, footer),
plus the shared header (nav wrapping at 1440).

Admin: `/admin` (dashboard), `/admin/orders`, `/admin/orders/[id]` (heading rhythm),
`/admin/products`, `/admin/inventory`, `/admin/reports`, `/admin/categories`,
`/admin/customers/[id]`, and the shared shell (top bar, sidebar indicator) used by all
23 admin routes.

---

## 9. Remaining visual differences (honest list)

1. **Revenue chart density.** Seed data has a single order day, so the 14-day frame shows one
   tall column. The frame is correct and continuous; the shape will fill in as real orders
   arrive. The reference's richer curve cannot be reproduced without inventing data.
2. **Delta chips.** Only the confirmed-value card shows a delta, and only when a prior
   7-day window has value. Other KPI cards show real subtext instead of invented deltas.
3. **"Best sellers" title.** With no confirmed orders the band honestly reads "Featured
   pieces"; it switches to "Best sellers" the moment confirmed order data exists.
4. **Order drawer vs full record.** The drawer shows summary + line items + totals + address
   + history + notes and links to the full page; it is not a full re-implementation of the
   609-line detail screen (status transitions, payment recording and notes stay on the full
   record).
5. **Status pills wrap** to two rows at 1440 (10 statuses). Reference shows ~6 tabs; we keep
   all statuses rather than hiding real workflow states.
6. **Buttons are forest-green**, the reference's primary button is near-black. Kept because
   forest is the approved brand accent and the admin pills already carry the near-black
   treatment; changing button colour would be a brand decision, not a fidelity fix.
7. **Storefront promo/showroom bands remain espresso** (brand), where the reference uses
   near-black (`#0d0d0d`). Close in value, not identical.
8. **Tablet header** collapses to the hamburger below `xl`; the reference's desktop nav is
   reproduced only at ≥1280px.

---

## 10. Gate results (exact commands, this working tree)

| Gate | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | exit 0 (no output) |
| Lint | `npx eslint . --max-warnings=0` | exit 0 |
| Unit/integration | `npx vitest run` | 17/17 files, 83/83 tests passed |
| Logic verification | `npm run verify` | `ALL LOGIC CHECKS PASSED` |
| Production bundle | `npm run cf:build` | exit 0, worker written |
| Route matrix | `/tmp/shot-matrix.js` (10 routes × 5 widths = 30 sweeps) | 30/30 HTTP 200, 0 horizontal overflow, `BAD: []` |
| Sidebar palette | `tests/sidebar-theme.test.ts` | 3/3 pass |

Console noise during captures: React #418 hydration text-mismatch on a few routes — the
pre-existing intermittent issue disclosed in the previous round. It is now **harmless for
content visibility** because the reveal contract no longer hides un-observed nodes; the
earlier "blank admin on mobile" symptom was reproduced, traced to that mismatch discarding
observed DOM, and fixed by the armed-reveal + MutationObserver design.

---

## 11. Known limitations

- `cf:preview` serves the last built bundle; the preview must be stopped before
  `cf:build` (building while it runs makes wrangler reload a half-written bundle).
- `env.IMAGES binding is not defined` warnings in local preview are pre-existing (no R2
  IMAGES binding locally) and non-fatal.
- The mobile bottom tab bar renders inline in full-page screenshots — a fixed-element
  capture artifact, not a layout bug.
- Screenshots are git-ignored (`qa-shots/`); they persist in the workspace for review but
  are not part of the commit.
- No production deploy and no database changes were made.
