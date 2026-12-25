# Phase A — Reference Specification (reference-accurate redesign)

**Sources:** `ref-assets/furnexa-storefront.mp4` ("Storefront reference", 41.03 s, frames in `ref-frames/storefront/`) and `ref-assets/stoqo-dashboard.mp4` ("Admin dashboard reference", 9.999 s, frames in `ref-frames/dashboard/`). Both re-examined frame-by-frame this round.

**Role of each video (per brief):** video 2 (admin) = primary visual target; video 1 (storefront) = baseline for identifying what must change.

> **✅ Decision (user-answered):** admin surface = **light, matching video 2 exactly** (light-gray canvas, white sidebar/cards, dark text, colored data accents) — the brief's charcoal wording is superseded. Storefront = **light/white base with charcoal bands** (marquee, featured band, proof band, footer) exactly as video 1 alternates. §D.0 resolved accordingly.

---

## §A. Storefront — video 1 (FURNEXA recording)

| # | Timestamp | Component | Layout & sizing | Typography & spacing | Colors & surfaces | Animation & interaction | Existing Xirel component | Required change |
|---|---|---|---|---|---|---|---|---|
| A1 | t0.0–4.0 | Header over hero | Full-width bar over photo: wordmark left, ~5 uppercase links centered-right, icon cluster right; compact height (~56–64 px); no border, no pills | Links ~11–12 px uppercase, wide tracking | Transparent over photo; white text | Sticky; no visible state change in frame | `site-header.tsx` (current: transparent-on-home + underline active) | Keep structure; verify compactness/spacing vs frame; **no hero text stack** behind it |
| A2 | t0.0–4.0 | Hero | **Photo is the entire hero** — no headline/copy/CTA visible in frame; furniture piece centered; identity = header wordmark only | — | Warm interior photo, slightly darkened edges | — | `hero.tsx` | **Drastically reduce copy.** Brief target: controlled XIREL identity + short headline + one sentence + one primary CTA (+ optional secondary only if composition supports). Remove eyebrow chip + 3-line headline + long paragraph + dual-button stack as currently built |
| A3 | t0.0–4.0 | Marquee | **Black strip at the hero's bottom edge** (below the photo, above content): repeated promo items separated by dots | ~11 px uppercase tracked | Black bg, white text | Continuous horizontal loop | `marquee.tsx` (currently ABOVE header, site top) | Reposition to directly below hero (per frame); keep loop; promo copy stays real |
| A4 | t10.0 | Shop by categories | Centered section title; **4 borderless product cards floating on white** — cutout-style product images (no image box, no cell border), name + price range under each, small arrows bottom-center | Title ~28–32 px light-weight; name ~14 px; price range gray ~13 px | White background, no card surfaces | Carousel arrows; card hover (subtle) | `category-carousel.tsx` (current: bordered cells with in-room photos) | Remove card borders/image boxes; use cutout-style presentation on white; price-range line under name; centered title |
| A5 | t20.0 | Best sellers (dark band) | Full-bleed **dark section**: large product photo left, dark panel + product card composition right; white section edges above/below | Title large, light | Near-black/charcoal band (#1c1c1c-ish) with white text | — | `featured-products.tsx` (current: light bordered grid) | Rebuild as dark band per frame: photo-led composition, not a light 4-up grid |
| A6 | t30.0 | "Trusted by Homeowners" | **Full dark section**, centered title only in frame (proof content below fold) | Title ~28 px white | Charcoal/black full-bleed | — | none (current homepage has no proof band) | Add a dark proof/credibility band — **content must be real** (no invented testimonials; use verifiable facts: showroom, atelier, delivery coverage) or omit if no genuine content |
| A7 | t40.0 | Footer | **Dark footer**: oversized wordmark left (~50% width), description + contact rows under it; Newsletter input top-right; 3 link columns (Links / Categories / Support); bottom copyright bar | Wordmark huge (~64–80 px); columns ~13 px; gray link text | Charcoal (#2b2b2b-ish) bg, white/gray text | Newsletter hover states | `site-footer.tsx` (current: dark `.footer-inverse` — close) | Verify proportions vs frame: wordmark scale, column set (Links/Categories/Support ≈ ours), newsletter placement; adjust to frame |
| A8 | t4–37 | Section rhythm | Alternating **light canvas ↔ dark bands**: hero(photo) → marquee(black) → categories(white) → best-sellers(dark) → trusted(dark) → footer(dark); large whitespace, centered titles on light sections | Titles consistently centered on light sections | Strict two-surface system: white + charcoal, photography supplies color | Scroll: standard, no scroll-jacking observed | `app/page.tsx` section order | Re-sequence homepage to the frame's alternation; dark bands = charcoal, light = white/near-white |

**Storefront motion (from video):** smooth page scroll, marquee loop, carousel slide on arrows, subtle hover on cards. No bounce/parallax observed. Current reveals/staging stay only where they read as "deliberate entrance" per brief; generic per-element scroll animation must be reduced.

---

## §B. Admin — video 2 (STOQO promo), page-by-page

| # | Timestamp | Component | Layout & sizing | Typography & spacing | Colors & surfaces | Animation & interaction | Existing Xirel component | Required change |
|---|---|---|---|---|---|---|---|---|
| B1 | t0.0–9.9 | Sidebar | ~200 px fixed left rail; logo top; store selector chip; grouped nav with **tiny uppercase group labels** (OVERVIEW / CATALOG / NETWORK / FINANCE); items = icon + label + optional **count badge** (Orders 25, Products 3); Settings pinned above a storage-usage chip + user row at bottom | Labels ~12–13 px; group labels ~10 px uppercase tracked | Sidebar surface lighter than canvas in video (see §D.0); active item = soft pill; badges = neutral/dark chips | **Nav pill slides between items**: `slidePill(navItem(page), { lead: 0.36, trail: 0.55 })` (lead edge first, trail settles) | `admin-shell.tsx` (current: grouped nav + morphing pill — structurally close) | Keep grouping/badges; match item density, group-label styling, bottom user/storage block; **pill timing to reference (lead .36 / trail .55)** |
| B2 | t0.0 | Top bar (all pages) | Right of sidebar: centered **search field** (⌘K hint), left = store/status chip, right = avatar stack + primary dark button ("Open POS") | ~13 px | Canvas-colored bar, hairline bottom | Search focus; button hover | `admin-shell.tsx` header (current: breadcrumb/title left, search center, locale/theme/notif/account right) | Match composition: search center with kbd hint, compact right cluster, one dark primary button; page title moves into page content (as reference does) |
| B3 | t6.0 | Dashboard header | Greeting **"Good afternoon, Ryan"** + meta line ("Thursday, Dec 10 — 6 of 8 stores open · synced 1 min ago"); right: period pills (Today/Week/Month) + Export + **New order** (dark) | Greeting ~24 px semibold; meta ~12 px gray | Canvas bg | Pill switch; count-up on KPI entry | overview `page.tsx` (current: eyebrow + h1 + desc + 2 buttons) | Adopt greeting + live meta line pattern (real data: date, open order counts); period pills + Export + one dark primary action |
| B4 | t6.0 | KPI row | **4 equal cards**: label + icon chip top-left, big value, delta line with colored arrow (green +12.4% / red −2.3%), micro-comparison text; 4th card = alert type with red count chip | Value ~28–30 px semibold tabular; label ~12 px; delta ~11 px | White/surface cards, hairline borders, radius ~12 px | **Count-up** `countUp(kpis(page), { duration: 0.95, ease: 'power3.out' })` | `MetricCard` + `count-up.tsx` (current: numeric count-up exists) | Match card anatomy: icon chip, delta vs prior period (real comparisons only), alert variant; count-up duration 950 ms power3-like easing |
| B5 | t6.0 | Revenue trends panel | Left ~2/3: title + subtitle + Filter control; big value + green delta chip; **area/line chart** with x-axis time labels, hover tooltip ($4,120 · Today 2:37 PM); right ~1/3 rail: **Stock Insight** amber/gold card ("Live"), **Needs attention** list (5 open, red badge; items with time-ago), **Top products** list (thumb + name + purple progress bar + count) | Panel titles ~16 px; rows ~12–13 px | Surface cards; amber insight card; purple = data accent | Chart entrance (grow), row hovers | overview page (current: revenue band + low-stock + recent enquiries panels) | Restructure to reference: chart panel + right rail (insight/attention/top); **all numbers real** (Xirel has no per-store data — map to order pipeline/stock/enquiries honestly) |
| B6 | t6.0 | Recent orders table | Panel with title + Sort/Filter controls; **dense rows**: avatar+name/phone, store, channel, status badge (Paid green / Out for delivery amber / Packing blue), amount right-aligned tabular | Rows ~28–32 px tall; ~12 px text | Hairline row separators, no zebra | Row hover; status chips | overview `Recent Order Requests` (current: reference/client/status/amount/placed) | Match density + anatomy: primary cell with sub-line, status chip styles (soft tinted), tabular amount; keep Xirel's real fields |
| B7 | t0.0 | Products page | Header: title + "12,400 products, 3,812 variants · stock shown per store"; right **Import CSV** (outline) + **Add product** (dark); filter chip row (search, Category: All, Brand: All, Stock: Any) + Healthy/Low/Out legend; **dense table**: thumb+name/SKU, Category, Price, **per-warehouse color-coded stock columns** (red/amber/green counts), Total, Status badge | ~11–12 px table text; headers ~11 px gray | White table, colored numeric cells (soft tinted), status badges | Cell hover; filter popovers | `/admin/products` (current: simpler table) | Add: header meta line, CSV/import + primary actions, filter chip row, legend, per-location stock columns **only if Xirel tracks multi-location** (it does not — use real single-warehouse stock + status instead; do not fake columns), status badges |
| B8 | t2.0 | Orders page | Status **tab pills with counts** (All 1,284 / Pending 25 / Packing 14 / Out for delivery 12 / Completed 2,132 / Returned 11); filter row (search, Store, Channel, Today); table (Order id, Customer+time, Store, Items, Total, Status); **right detail drawer** (~380 px): order id + date, status timeline (Placed → Packed → Picked up), ITEMS list with thumbs/price, subtotal/delivery/coupon/total, delivery block (address, rider), footer buttons (Invoice outline, Track rider dark) | Tabs ~12 px; table ~12 px; drawer sections labeled uppercase ~10 px | Status tints: green/amber/blue/red soft chips | Drawer slide-in; tab switch (pill transition) | `/admin/orders` + detail route (current: full-width table; detail = separate route) | Add status tab pills with real counts; keep table; **detail view as right drawer** (or match current route but styled as drawer panel) with timeline anatomy; real order data |
| B9 | t8.0 | Reports page | Header + This quarter/Export; **KPI row** (Net sales $3.46M / Gross profit $918K / Purchases $1.91M / Tax collected $184K) each with icon chip + delta line; **Revenue trend** panel with Sales/Profit/Orders tabs + chart; **Store share** panel (name + value + % + purple bars); **Report library** table (Report / Schedule / Status chip / Download link) | KPI value ~24 px; deltas ~11 px green/red | Surface cards; purple bars = data accent; green/red deltas | KPI count-up; chart grow; tab switch | `/admin/reports` (current: 4 KPIs + workflow bars + most-requested + reach) | Restructure: KPI row with icon+deltas (real calcs), trend chart with metric tabs (real series), share/breakdown bar panel (real: category or payment split), report library table (real exports available — or honest "no scheduled reports" state) |
| B10 | t0–9.9 | Motion system | Code overlay specifies exact behavior: page exit `autoAlpha 0, blur 10px, y −12, 0.3s`; card enter `from: autoAlpha 0, blur 12px, y 24, stagger 0.045, delay 0.28, power3.out`; KPI count-up 0.95 s power3.out; nav pill lead 0.36 / trail 0.55 | — | — | GSAP-class curves | motion A–D built last round | **Align**: pill lead/trail timing; card entrance = fade+blur+y with stagger (blur allowed here — reference specifies it); page transition = fade+blur+lift; count-up 0.95 s. Reduced-motion still freezes all |

---

## §C. Route ↔ component map

| Reference screen | Xirel route | Key components |
|---|---|---|
| Storefront hero/header/marquee | `/` | `site-header`, `hero`, `marquee`, `storefront-chrome` |
| Categories | `/` | `category-carousel` |
| Best sellers / featured | `/` + `/shop` | `featured-products`, `product-card` |
| Proof band | `/` | new (only with real content) |
| Footer | all storefront | `site-footer` |
| Dashboard | `/admin` | `admin-shell`, overview `page.tsx`, `MetricCard`, chart panels |
| Products | `/admin/products` | products table page |
| Orders (+drawer) | `/admin/orders`, `/admin/orders/[id]` | orders table + detail |
| Reports | `/admin/reports` | reports page |
| Inventory/PO | `/admin/inventory` (+PO routes) | inventory page (tabs/filters/density per brief §3) |
| Remaining admin | `/admin/*` | same shell + table language |

---

## §D. Design foundation (Phase B) — from the references

### D.0 RESOLVED: admin surface color = LIGHT (video wins, user-confirmed)
- Canvas `#f6f7f8`-class neutral light gray, white sidebar/cards, dark text `#1c1d1f`, green/amber/red/purple data accents, near-black primary buttons, hairline borders `#e5e7eb`-class.
- Warm ivory is out: admin canvas must read NEUTRAL (video), not paper-warm (previous build).

### D.1 Storefront (settled by video + brief)
- Two-surface system: **white/ivory canvas + charcoal bands** (`#1c1c1c`-class), photography supplies color.
- Marquee: black strip, white uppercase tracked text, dot separators, below hero.
- Typography: light-weight large centered section titles (~28–32 px), body ~14 px, meta ~12–13 px gray.
- Cards: categories borderless/floating; products inside dark band = photo-led.
- Radius: soft ~10–14 px on dark-band cards; light sections borderless.
- Motion: marquee loop, carousel slide, subtle hover; entrance motion restrained (brief: avoid generic scroll-triggered animation on every element).

### D.2 Admin (structure settled by video; colors pending D.0)
- Sidebar ~200 px, grouped nav, tiny uppercase group labels, count badges, bottom user block.
- Top bar: centered search + kbd hint, compact right cluster, one dark primary button.
- KPI card anatomy: icon chip + label, big tabular value, colored delta vs prior period.
- Panels: title + subtitle + control top-right; dense rows; hairline separators; soft tinted status chips; tabular numerals.
- Tables: ~11–12 px, avatar/sub-line primary cells, status chips, right-aligned tabular amounts.
- Motion: pill lead/trail (.36/.55), card enter fade+blur(12px)+y(24) stagger .045 delay .28, page exit fade+blur(10px)+y(−12) .3 s, count-up .95 s.

---

## §E. Explicit restrictions carried from the brief
- No invented brand direction; no light-ivory admin (pending D.0 resolution); no generic SaaS patterns.
- No excessive hero copy; no oversized descriptions on every admin page.
- No gradients/glass/decorative elements beyond what the reference shows.
- No dummy data replacing real content; no meaningless sample metrics.
- Do not claim accuracy without screenshot comparisons (Phase F).
