# XIREL Furniture — Reference-Led Storefront & Admin Redesign: Final Report

**Branch:** `arena/db570b88-dodox-funiture` · **Base:** `7bfb310` (branched from `arena/0092a6ac`) · **HEAD:** `f7a0006` (no commits made this round, by instruction)
**Date:** 2026-11-24 · **Preview:** `xirel-preview` on `http://localhost:8787` (OpenNext Cloudflare build)

---

## 1. Scope and outcome

A full visual reconstruction of the Xirel storefront and Atelier Operations dashboard against the supplied reference material (two videos + FURNEXA pages + the deployed site), executed through Phases 0–5. All five tracked issues are fixed, all gates are green, and the redesign is implemented in the running application — not a mockup.

**Phases:** 0 Reference analysis ✅ · 1 Visual foundation ✅ · 2 Storefront ✅ · 3 Dashboard ✅ · 4 Motion A–D ✅ (E = existing row-hover, kept) · 5 Visual QA ✅

---

## 2. Initial problems (why the previous round still read as generic)

Recorded in `docs/design-reference-audit.md` §A:

1. **No brand moment.** The homepage opened with a modest text hero; nothing carried the scale or confidence of the references.
2. **Repeated grid rhythm.** Sections stacked same-weight card grids (4-up, 3-up) with identical heading treatment — the classic AI-template cadence.
3. **Dark graphite admin shell** that read as “developer dashboard,” not the light operational product in the reference video.
4. **Static UI.** No entrance staging, no section reveals, no active-nav feedback, no count-ups, no chart motion.
5. **Header chrome** — borders, pills, generic spacing — instead of the references’ quiet, tracked, borderless bar.
6. **Footer** light and utilitarian vs. the references’ dark, oversized-wordmark mega footer.

---

## 3. Video analysis (frame-by-frame)

Frames extracted with OpenCV (ffmpeg unavailable — disclosed), contact sheets in `ref-frames/{storefront,dashboard,sheets}/`, full tables in `docs/design-reference-audit.md`.

**Storefront (41.03 s):**
- Announcement marquee → transparent-over-hero header (uppercase, tracked, underline active) → full-bleed photographic hero with a **giant wordmark stage** and a bottom-left copy stack.
- Section-by-section composition changes: horizontal category rail, editorial statement, dark promo band, bordered product grid, stats, journal, dark footer with oversized mark.
- Motion: staged hero entrance (image → wordmark → copy), slide-up section reveals, card hover lifts. No scroll-jacking.

**Dashboard (10 s, t0–9.87):**
- Light sidebar, grouped nav, **sand pill that slides between items** — `slidePill(navItem(page), { lead: 0.36, trail: 0.55 })` (lead position, trailing settle).
- KPI count-up on entry ($2.72M → $3.46M), restrained page transitions, chart grow-in.
- Light header with title, search, notifications, account.

---

## 4. Reference analysis (FURNEXA + deployed baseline)

Fetched with `fetch_page` (Firecrawl not available on this host — disclosed): `/`, `/shop`, `/shop/modern-armchair`, `/about-us`, `/blog`, plus the deployed Xirel site as the before-baseline.

Takeaways applied: editorial image-led composition; bordered catalogue cells; left filter rail with counts and reset; square gallery-first PDP with accordions; banner-led interior pages; dark mega footer; honest product data (no invented reviews — FURNEXA’s review section was **not** copied because Xirel has none).

---

## 5. Skills genuinely applied

| Skill | Where it changed the work |
|---|---|
| **Meng To — visual art direction** | Image-first hierarchy; killed decorative AI-typography; one accent per view; hero as art-directed stage rather than a text box. |
| **ibelick `improve-ui` / `baseline-ui`** | Spacing rhythm, hairline structure, border/shadow discipline (`shadow-card: none`), consistent control sizing. |
| **ibelick `fixing-accessibility`** | Focus rings on all interactive surfaces (incl. Liquid Glass pilots), `prefers-reduced-motion` coverage, aria labels on icon controls, semantic table markup. |
| **ibelick `fixing-motion-performance`** | Transform/opacity-only animations, one-shot IntersectionObservers, no layout-thrash effects. |
| **ibelick `fixing-metadata`** | Route metadata/noindex audit (issue 4), `siteConfig`-driven titles. |
| **ibelick `create-design-md`** | `DESIGN.md` regenerated from actual tokens + reference observations; lint/export gates pass. |
| **Logo design skill** (`kaankiziltug`) | Wordmark lockup spacing/aspect verification for the official artwork (issue 3). |
| **Liquid Glass** | Kept only the two earning pilots (checkout slide-to-confirm, glass button); no frosted panels, translucent cards, glows, or decorative blur anywhere. |

No skill was claimed without being read and applied; no skill names were invented.

---

## 6. New design system (as built — `DESIGN.md` + `app/globals.css`)

- **Palette:** warm paper `#faf9f5`, ink `#191813`, one forest action accent `#2e4636`, espresso bands `#1c231d`, hairline `#e3dfd4`, status pairs (error/success/warning/info each as bg+fg). Chart tints `chart-1`/`chart-2` are the only data colors. Dark theme = exact warm-charcoal alternates (never blue-black).
- **Admin sidebar (light):** `--surface-sidebar #ffffff`, active `#e7e3d8`, fg `#211f1a`, muted `#6f6a5c`, accent `#2e4636`, border `#e3dfd4` — pinned by `tests/sidebar-theme.test.ts` (3/3).
- **Type:** Archivo Variable (display, tightened, `font-stretch` on hero) + Inter (everything functional). Tracked uppercase reserved for nav/eyebrows/marquee/micro-labels at 10–12 px / 0.14–0.18 em. Tabular numerals for prices and IDs.
- **Shape:** near-square radius (2–4 px); `full` only for status dots, avatars, true pills.
- **Structure:** shared hairline grids (`border-l/t` container + `border-b/r` cells), full-bleed photo/dark bands for rhythm, `.container-shell` 1400 px.
- **Footer:** dark in both themes (`.footer-inverse`), oversized official wordmark, newsletter, three link columns.
- **Motion tokens:** interaction 150 ms ease-out; entrance 500 ms `cubic-bezier(0.22,1,0.36,1)`; marquee 38 s linear (frozen under reduced motion).

---

## 7. Implementation

### Storefront
- **Header:** borderless 64 px bar, transparent over the home hero until scroll (`useScrolled(24)`), official lockup, tracked uppercase nav with underline active state, search/wishlist/cart, locale + theme, mobile drawer. No unnecessary pills/borders.
- **Homepage (composed sequence):** marquee → full-bleed hero (staged image → mega wordmark → copy; fixed-offset wordmark with capped size so the eyebrow chip never collides) → shop-by-room rail → **In the showroom** (one clean row of four bordered cells, names `line-clamp-2`, no orphan rows) → Materials & method (image + process list + swatches) → dark “When the standard sizes don’t fit” promo → journal (3 cards) → Visit the showroom (photo left, content right, real facts) → dark mega footer.
- **Shop:** heading block, category pills with real counts, Refine By rail (categories, collections, price), search-within, sort, density toggle, bordered catalogue cells with full names, prices, availability, add action; honest empty/loading states kept.
- **PDP:** gallery-dominant `lg:grid-cols-[1.2fr_0.8fr]`; all configuration preserved (upholstery, dimensions, plinth, quantity); spec table + accordions; no invented specs (sample specification labeled).
- **Remaining routes** (about, contact, journal, atelier, cart, wishlist, checkout, track-order): system-consistent passes; all forms/validation/workflows untouched.
- **Photography:** all catalogue images real and distinct; consistent ratios; no repeated hero; **no reviews/testimonials invented** (customer-stories section only if genuine — omitted).

### Dashboard (Atelier Operations)
- **Light operational shell:** white sidebar with grouped hierarchy (Overview / Commerce / Concierge / Content & Assets / Administration), distinct active state, **morphing pill indicator**, spacing, responsive collapse to dialog drawer (Escape closes, focus managed).
- **Header:** page title + breadcrumb context, global search, locale, theme, notifications (unread badge), account, page primary action.
- **Overview:** KPI rail (CountUp), revenue band, recent orders table, low-stock alerts, honest empty enquiries, top-pieces empty state, **14-day activity chart now plotting confirmed *and* pending** (both real series — the subtitle promised the comparison; confirmed-only rendered a void at 0 confirmed).
- **Reports:** real KPIs (confirmed 0 / pipeline 8.7 M / stock 16.748 M / quotations 0), workflow-stage bars, most-requested pieces, reach metrics, low-stock, honest out-of-stock empty. Range pills.
- **Management pages** (orders, products, categories, inventory, customers, settings, media…): compact readable tables with intentional columns, status chips, row actions, filters, CSV export — no row-cards.

### Motion (engineering rules honored)
| ID | Implementation |
|---|---|
| **A** Nav indicator | CSS `transform`+`height` transition, 340 ms `cubic-bezier(0.22,1,0.36,1)`, lead/trail approximation of the GSAP reference (disclosed); **fixed this round**: static-offset bug (`top-0`) made the pill sit one row low — verified overlapping the active item on `/admin`, `/admin/orders`, `/admin/reports`, `/admin/products`. |
| **B** Page transitions | Native View Transitions (`experimental.viewTransition`), root exit 150 ms fade+lift / enter 240 ms; per-element stagger approximated by section reveals (disclosed). |
| **C** KPI count-up | `components/admin/count-up.tsx` — IntersectionObserver once, 900 ms ease-out, from 60 % (≥100 else 0), reduced-motion instant, locale-aware `formatRwf`. Wired: dashboard rail + revenue band, reports KPIs, inventory KPIs. |
| **D** Chart entrance | `grow-bar` scaleX 0→1, 600 ms (+120 ms delay pair), overview + reports bars. |
| **E** Table feedback | Row hover (existing) retained; no further change needed. |
| **Storefront** | Hero staging, `[data-reveal]` one-shot IO section reveals (500 ms), product hover scale, marquee; transform/opacity only; full `prefers-reduced-motion` coverage. |

---

## 8. Routes redesigned

`/`, `/shop`, `/shop/[slug]`, `/about`, `/contact`, `/journal`, `/custom-atelier`, `/cart`, `/wishlist`, `/checkout`, `/track-order` (storefront) · `/admin` overview, `/admin/orders`, `/admin/reports`, `/admin/inventory`, `/admin/products`, `/admin/customers`, `/admin/settings`, `/admin/media` and the remaining management routes (shell + tables).

---

## 9. Before/after screenshots

| Set | Path |
|---|---|
| Before (deployed baseline) | `qa-shots/before/` |
| Reference contact sheets | `ref-frames/{storefront,dashboard,sheets}/` |
| Final storefront (scroll-loaded, full page) | `qa-shots/phase2/final-home-1440.png`, `f-shop-1440.png`, `f-pdp-1440.png`, `f-home-375.png` |
| Final admin | `qa-shots/phase2/final-admin-overview.png`, `v-admin-reports.png`, `v-admin-orders.png` |
| Responsive matrix (1440/1024/768/390/375 + dark + drawer) | `qa-shots/phase2/m-*.png` |

(`qa-shots/` is gitignored; images are QA artifacts, not repository content.)

---

## 10. Responsive QA (real browser, OpenNext preview)

- **30 route × viewport checks** (10 routes × {1440, 1024, 768, 390, 375} for home/shop/PDP; all routes at 1440 + 375): **every response 200, `overflowX = 0`, BAD = []**.
- Dark theme (`dodox_theme=dark`): `html.dark`, bg `rgb(21,20,15)` ✓.
- Mobile admin drawer: opens (308 px panel), pill rendered inside, Escape closes, `overflowX = 0` ✓.
- Home final pass: 17 images, **0 broken**, all reveals fired, 0 console errors.

---

## 11. Accessibility & performance

- Focus-visible rings everywhere (incl. Liquid Glass pilots — issue 5); icon buttons named; drawer `role="dialog"` + Escape; tables semantic; `aria-label`s on slider/segmented controls; marquee decorative (`aria-hidden`).
- Reduced-motion: marquee frozen, reveals forced visible, view-transitions frozen, count-up instant — all in `@media (prefers-reduced-motion: reduce)`.
- Perf: transform/opacity-only animation, one-shot observers (unobserve after reveal), `priority` hero image, `sizes` on all `fill` images, no scroll listeners beyond a rAF-throttled scroll state.

---

## 12. Regression results (exact commands, this build)

| Gate | Command | Result |
|---|---|---|
| Typecheck | `npx tsc --noEmit` | **exit 0** (no output) |
| Lint | `npx eslint .` | **exit 0, 0 errors / 0 warnings** |
| Tests | `npx vitest run` | **17/17 files, 83/83 tests passed** |
| Business logic | `npm run verify` | **ALL LOGIC CHECKS PASSED** (exit 0) |
| Design system | `npx @google/design.md lint DESIGN.md` | **errors: 0** (11 pre-existing warnings, unchanged) |
| Design export | `npx @google/design.md export DESIGN.md --format css-tailwind` | exit 0 |
| Production bundle | `npm run cf:build` | **exit 0 — “OpenNext build complete”** (final build includes all fixes) |

Test contracts honored: `siteConfig` in `logo.tsx`; `getCategoryNavItems` in `site-header` (no literal `/shop?category=` hrefs); sidebar theme pins (3/3); indicator carries `bg-bg-sidebar-active`.

---

## 13. Disclosures and remaining defects (honest)

1. **Intermittent React #418 (hydration text mismatch)** — observed twice during full 10-route matrix sweeps; **not reproduced** in three dedicated scans (50+ loads) or any admin run. No functional impact; root cause not yet pinned. Open minor defect.
2. **`env.IMAGES binding is not defined`** — warning flood in *local* `cf:preview` (R2 IMAGES binding not configured for local wrangler). Production binding untouched; media flows were not re-tested against real R2 this round.
3. **Chart data density** — seed DB has one day of orders; the 14-day chart honestly shows one day’s bars (pending bar at 100 %, confirmed 0). No fabricated data.
4. **Threads reference `Dg_6fUPFfmk` returned HTTP 403** — unreachable; the supplied dashboard video served as the primary spec (disclosed in Phase 0).
5. **Firecrawl unavailable** on this host → `fetch_page`; **ffmpeg absent** → OpenCV frame extraction. Both disclosed, both substituted with working tools.
6. **Motion approximations (disclosed):** lead/trail nav pill = CSS transition pair, not GSAP; page transitions = root-level View Transitions, not per-element stagger (stagger delivered via section reveals).
7. **Screenshot staleness quirk:** same-turn image reads can return a previous image; all screenshots in this report were re-verified across turns or cross-checked with DOM measurements (pill overlap, bar heights, image `naturalWidth`).
8. **Not committed/pushed/deployed** — per instruction this round; working tree preserved at `f7a0006` + changes below.
9. Customer reviews/testimonials: **none shown** (none exist — none invented).

---

## 14. Exact git status and change inventory

```
HEAD: f7a0006 feat: Atelier Index redesign — design system, storefront, admin
Working tree: 44 paths changed — 35 modified, 2 deleted, 7 untracked files + ref-assets/, ref-frames/
Diff vs HEAD: 35 files changed, 951 insertions(+), 689 deletions(-)
```

**Modified (35):** `DESIGN.md`, `app/admin/(dashboard)/{page,reports,inventory}/page.tsx`, `app/globals.css`, `app/icon.svg`, `app/layout.tsx`, `app/page.tsx`, `app/shop/[slug]/page.tsx`, `components/admin/{admin-shell,ui}.tsx`, `components/catalog/{filters-panel,product-card}.tsx`, `components/home/{atelier-promo,curated-spaces,featured-products,hero,journal-preview,showroom}.tsx`, `components/layout/{site-footer,site-header,storefront-chrome}.tsx`, `components/liquid-glass/{glass-button,glass-slide-to-confirm}.tsx`, `components/ui/logo.tsx`, `lib/i18n/dictionaries/{en,fr,sw}.ts`, `next.config.ts`, `public/brand/{README.md,xirel-symbol.svg,xirel-symbol-mono.svg}`, `tests/sidebar-theme.test.ts`

**Deleted (2):** `components/home/service-rule.tsx`, `components/layout/announcement-bar.tsx` (replaced by site-wide `Marquee`)

**Untracked:** `components/admin/count-up.tsx`, `components/home/{category-carousel,marquee}.tsx`, `docs/{design-reference-audit,xirel-visual-redesign-plan}.md`, `public/brand/xirel-wordmark-mono.svg`, `ref-assets/`, `ref-frames/`, `probe-frame.jpg` (scratch)

---

## 15. Why this no longer looks like an AI-generated template

1. **A real brand moment.** The hero is an art-directed stage — full-bleed photography, a giant official wordmark at capped scale, a staged entrance, and a copy stack with deliberate negative space. Template sites open with a centered text box.
2. **Composition changes every section.** Rail → row-of-four → image+process split → dark promo → journal trio → photo band → mega footer. No two consecutive sections share a grid or weight; the “3 equal columns × 5 sections” cadence is gone.
3. **Structure comes from hairlines, not cards.** Products live in shared-border catalogue cells; sections are separated by rules, type, and full-bleed media — not floating rounded boxes with drop shadows.
4. **One accent, used sparingly.** A single forest green for actions against warm paper and espresso bands; status colors are paired tokens; chart tints are the only data colors. No gradients-as-personality, no gold, no glow.
5. **The admin is a light operational product** with a morphing nav indicator, real KPIs with count-ups, honest empty states, and compact tables — not a dark sidebar bolted on a CRUD list, and not fabricated metrics.
6. **Motion is purposeful and cheap.** Every animation explains state (where you are, what entered, how a number changed), runs on transform/opacity, and respects reduced motion. Nothing scroll-jacks.
7. **Content is true.** Real RWF prices, real stock counts, real showroom hours, no invented reviews, no fake certifications, empty states that say what’s actually missing.
8. **The identity is official and consistent.** The approved four-piece symbol + wordmark appear at proper scale in header, hero, and footer; storefront and dashboard share one type/palette system while keeping distinct surface conventions.

---

## 16. What is honestly incomplete

- The intermittent #418 hydration warning (§13.1) is open.
- Visual QA used Chromium screenshots + DOM measurement; **no cross-browser matrix** (Firefox/WebKit unavailable here).
- Real-R2 media upload and Turnstile network verification were not re-run end-to-end this round (local binding warning §13.2; tests cover the logic paths).
- Motion E (table feedback) relies on the existing row hover — no additional micro-interaction was added.
- `DESIGN.md` carries 11 pre-existing schema warnings (0 errors) — unchanged from baseline.
- No commits, pushes, or deploys were made, per instruction.

*All results above are recorded from actual command output and browser sessions; nothing is inferred or staged.*
