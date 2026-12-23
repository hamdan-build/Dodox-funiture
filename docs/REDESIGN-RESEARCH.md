# Xirel Visual Redesign — Research Record & Art Direction

Phase 1 deliverable. Written before any implementation, per the redesign brief.
Evidence sources: installed skill files (cloned this session), rendered metrics from the
live preview (localhost:8787), source scans of the repository, and the existing asset set.

---

## 1. Skills actually inspected

Cloned and read in full (actual `SKILL.md` files, not README summaries):

| # | Skill | Path (clone) | Rules extracted that govern this redesign |
|---|-------|--------------|-------------------------------------------|
| 1 | `no-ai-design-slop` (MengTo) | `/tmp/ref-mengto/agent-skills/ui/no-ai-design-slop/` | Slop = choice by reflex, not product reason. Proximity before containers; hierarchy before labels; one focal point per viewport; Removal Test (name it → state its job → remove mentally → delete if meaning survives). Read `ARTICLE.md` pattern library in full: eyebrow-over-every-heading, card apocalypse, fake proof, tracked uppercase micro-labels, identical section padding, generic landing sequence, glass with no layering model. |
| 2 | `audit-ai-design-slop` (MengTo) | `/tmp/ref-mengto/agent-skills/ui/audit-ai-design-slop/` | Evidence-backed audit format: classify Quality defect vs Slop pattern; P0–P3; group by root cause; default to subtraction; no numeric scores. Used for §2 Visual audit below. |
| 3 | `clean-minimal-beige-light-mode` (MengTo) | `/tmp/ref-mengto/agent-skills/web-design/clean-minimal-beige-light-mode/` | Read as the reference for what the current design already is — and why it fails here: the skill itself warns against ornate paper flourishes and heavy cards. Adopted only its discipline (low-contrast structure, sparse accent, quiet grids); **rejected its palette** (the brief rejects beige-as-luxury). |
| 4 | `image-first-grid-layout` (MengTo) | `/tmp/ref-mengto/agent-skills/web-design/image-first-grid-layout/` | Hero = full-bleed photographic stage; dark washes for readability; content anchored low/along an edge, not centered SaaS; quiet structural rails; restrained palette that is image-responsive; cards lightly framed so they sit ON the image. Governs the new homepage hero and category mosaic. |
| 5 | `build-awwwards-quality-sites` (MengTo) | `/tmp/ref-mengto/agent-skills/web-design/build-awwwards-quality-sites/` | One visual thesis; authored first viewport; honest asset system (no fake proof, no invented logos); static first frame complete without JS; reject ornamental bento, glass-everywhere, fake testimonials; validate with real build + browser. Adopted as acceptance bar (never as an award claim). |
| 6 | `improve-ui` (ibelick) | `/tmp/ref-ibelick2/skills/improve-ui/` | Evidence gate for changes: contract + runtime + correction proofs; preserve identity; smallest correction using existing owners. Used to keep the redesign from inventing parallel systems. |
| 7 | `baseline-ui` (ibelick) | `/tmp/ref-ibelick2/skills/baseline-ui/` | Hard constraints adopted: no animation unless it explains state; compositor-only props; ≤200ms interaction feedback; `ease-out` entrances; `text-balance` headings; `tabular-nums` data; one accent per view; empty states get one clear action; AlertDialog for destructive; `h-dvh` not `h-screen`. |
| 8 | `fixing-accessibility` (ibelick) | `/tmp/ref-ibelick2/skills/fixing-accessibility/` | Priority order: accessible names → keyboard → focus/dialogs → semantics → forms/errors (aria-describedby, aria-invalid) → announcements → contrast → motion. All field errors already use `role="alert"`; keep and extend. |
| 9 | `fixing-motion-performance` (ibelick) | `/tmp/ref-ibelick2/skills/fixing-motion-performance/` | Never animate layout; measure-once/FLIP; no scroll-driven JS loops; blur ≤8px one-shot only; pause offscreen; no mixed animation systems. |
| 10 | `fixing-metadata` (ibelick) | `/tmp/ref-ibelick2/skills/fixing-metadata/` | One metadata system per page (Next Metadata API already in use — keep); titles short + consistent; noindex only private; absolute OG URLs (already done); theme-color intentional; JSON-LD only when it maps to real content (none today — do not add fake ratings markup). |
| 11 | `create-design-md` (ibelick) | `/tmp/ref-ibelick2/skills/create-design-md/` | DESIGN.md contract: frontmatter tokens (colors/typography/rounded/spacing) + prose rules that change implementation; `npx @google/design.md lint` + `export --format css-tailwind` must pass; do not promote accidental patterns into decisions. Governs §3 and the DESIGN.md rewrite. |
| 12 | `logo-design` (kaankiziltug) | `/tmp/ref-logo/skills/logo-design/` | Logo = identifier, not explanation; approved four-piece interlocking Xirel symbol must be respected (no new concepts, no XF initials, no sofa/house pictograms). Current vector stays documented as TEMPORARY with its replacement path intact. 16px/one-colour/reversed tests already recorded in `public/brand/README.md`. |

Also verified: `components/liquid-glass/` (9-file closure + barrel) is present and compiling;
its pilot usage is limited to hero, checkout slide, order confirmation (3 surfaces).

**Not found / not used:** `frontend-design` (does not exist in MengTo/Skills — confirmed again this
session). The brief's "audit" maps to `ui/audit-ai-design-slop`; codex also ships
`audit-reference-originality` and `audit-verify-explain-grade-5` (read headings only, not applicable
to visual work).

---

## 2. Visual audit (evidence)

Captured from the running preview at 1440×960 and 390×844 (`/tmp/qa-before/`, metrics in
`metrics.json`). Before-screenshots exist for home, shop, PDP, cart, checkout, atelier, about,
journal, contact, admin login at both widths.

### Rendered facts (desktop homepage)
- Body background `rgb(243,239,229)` (ivory), body text `rgb(41,40,32)` — the beige base.
- `h1` = Cormorant Garamond 68px/400 — serif used for the primary statement.
- Body copy on hero = **11px**; eyebrows = 11px/500 bronze `rgb(138,101,64)` — micro-type floor.
- 9 `<section>`s, 39 card-like elements on one page.
- `h1` text = **"Furniture That Makes Every Space Feel Like Home."** — the exact headline the
  brief bans, still live.

### Source scans
| Pattern | Count | Verdict |
|---|---|---|
| `.eyebrow` class references | 68 | Slop P2 — decorative labels carrying hierarchy that type should carry |
| `uppercase tracking-[…]` micro-labels | 185 | Slop P2 — tracked uppercase used as decoration |
| `rounded-*` utilities | 49 | Rounded-rectangle default shape language |
| Homepage sections (fixed stack) | 9 | Generic landing sequence: hero → rooms → products → promo → craft → standard → testimonials → journal → newsletter |
| Home copy offenders | `heroTitle1/Emphasis/2` ("Furniture That Makes / Every Space / Feel Like Home."), `promoTitle` ("Redefine Your Living Space."), `featuredTitle` ("Featured Masterpieces") | Banned generic marketing copy |
| Fake proof | `data/reviews.ts` self-declares "SAMPLE REVIEW CONTENT — NOT VERIFIED" yet renders with `verified: true`; homepage `Testimonials` hardcodes `rating={5}` stars; `data/products.ts` carries invented `rating: 4.7–4.9` shown on cards and PDP | Slop P0 — deceptive proof; must be removed from all customer-facing surfaces |
| Glass pilots | hero (decorative overlay), checkout slide (functional), order confirmation | Hero glass has no layering job → remove; slide → keep (interaction it drives is the order commit); confirmation → evaluate in Phase 3 |
| Newsletter | homepage section + footer form | Duplicate section → keep footer only |
| Admin orders | single `<table class="min-w-[720px]>` | Desktop table only; no purpose-built mobile cards (brief §5.B) |
| Admin dashboard | 4 × `MetricCard` in a rounded-card KPI grid | Carded metrics; action-first ordering not guaranteed |

### Asset inventory (all local, no third-party stock)
- 21 product JPEGs (studio, consistent light-floor look), 5 room images, 4 journal, 2 editorial,
  2 atelier, 1 hero (1800×1013 dusk living room with Kigali hillside view). Read three directly:
  hero = dusk interior, timber panelling, curved bouclé sofa — strong stage image;
  `imanzi-sofa.jpg` = honest studio product shot; `dining-room.jpg` = warm material interior.
- Verdict: the set is coherent and product-specific; it can carry an image-first direction.
  No missing/broken paths found in `data/*.ts`. Re-crops and aspect-ratio discipline needed,
  not replacement imagery.

---

## 3. New art direction — "The Atelier Index"

**Thesis:** Xirel is presented the way an architecture practice presents its work — an index of
projects and materials. Ruled structure instead of cards; a confident expanded grotesque for
signage-scale statements; Inter for every shopping and operational task; photography supplies all
the warmth; one deep-forest action colour replaces bronze/gold luxury signalling. Paper and ink,
not beige and gilt.

**Reference brands studied for principles (not layouts):** Vitra (product-first confidence,
typographic authority, zero decoration), HAY (honest grids, approachable contemporary colour),
Poliform / B&B Italia (architectural restraint, inverted dark bands, material close-ups),
Herman Miller (information honesty), Muuto (calm rhythm, single accent), Design Within Reach
(catalogue rigour, clear product data). Extracted: how products sit in the frame, how type
creates hierarchy without labels, how whitespace paces a page, how editorial supports commerce.
No logos, layouts, or copy reproduced.

**What this rejects (mapped to the audit):** beige base + serif everywhere; bronze accent;
tracked uppercase eyebrows; nine-section card stack; fake testimonials and ratings; banned
headlines; decorative glass; uniform card grids; tiny 11px metadata.

---

## 4. Typography proposal

| Role | Face | Source | Usage |
|---|---|---|---|
| Display | **Archivo Variable** (width + weight axes) | `@fontsource-variable/archivo` via npm → `public/fonts/` (registry reachable; no CDN at build) | Page titles, home masthead, section leads, journal titles. Expanded semi-bold, tight tracking, sentence case. |
| Functional | **Inter Variable** (kept) | existing `public/fonts/inter-var.woff2` | Nav, body, prices, forms, tables, admin, captions, buttons. |

- Two families maximum; hierarchy from scale/weight/width, not extra faces.
- Scale: home masthead `clamp(40px, 6.5vw, 84px)`; page h1 36–48px; section title 26–40px;
  body 15–16px; meta/caption **12–13px floor** (11px removed); data uses `tabular-nums`.
- Sentence case everywhere. No wide-tracked uppercase. No serif headings by default —
  Cormorant removed from the display role (font files may remain for any single editorial
  pull-quote; decision: remove entirely to make the break unambiguous).
- `text-balance` on headings, `text-pretty` on body (baseline-ui).

## 5. Colour proposal

| Token | Value | Role |
|---|---|---|
| paper | `#FAF9F5` | Page base (warm white — not beige) |
| surface | `#FFFFFF` | Product studio panels, inputs |
| ink | `#191813` | Primary text, inverted bands |
| ink-soft / muted | `#4A473F` / `#6E6A5F` | Secondary / meta text |
| line | `#E3DFD4` → strong `#CBC6B8` | Hairlines, rules, table rows |
| **forest (accent)** | `#2E4636`, hover `#24382B` | Links, primary buttons, focus, active states — one accent per view |
| band | `#1C231D` | Inverted editorial bands (atelier invitation) |
| status | existing AA error/warning/success/info tokens | Retuned backgrounds to the new neutrals only |

- Dark mode: `#15140F` base, `#1E1D17` elevated, `#F1EFE7` text, `#33312A` lines,
  `#9DBFA8` accent — complete tonal system, not black+neon (ARTICLE §5).
- Admin shell: graphite sidebar `#211F1A` + paper content — an operational tool, visually
  distinct from the storefront without being "storefront dark mode".
- Charts: retune existing5 chart tokens to forest/ink family + one clay for contrast.

## 6. Layout principles

1. Content shell max 1400px; media allowed full-bleed; gutters 24px desktop / 16px mobile.
2. 12-column editorial grid; deliberate asymmetry (offset text columns beside media).
3. **Sections are ruled, not carded.** Hairline rules + type carry structure; cards only where
   items are genuinely repeated units (product tiles in shop grid, admin rows).
4. Vertical rhythm varies by job: dense index sections (tight) alternate with media stages —
   no uniform `py-24` on every section (ARTICLE §2).
5. Radius: 2px on controls, 0 on media/sections; pills reserved for real statuses only.
6. Shadows: none on storefront surfaces; elevation only for modals/menus/drawers.
7. Product grids: shop = consistent 4:5 media, 2/3/4 columns by breakpoint; homepage =
   editorial mix (one large + supporting rows) so it is not the same card grid twice.
8. Mobile is authored, not collapsed: category mosaic re-composes, admin tables become cards,
   actions stay ≥44px, no horizontal table scroll on phones.
9. Focus visible everywhere (existing `focus-ring` retuned to forest); contrast ≥ WCAG AA
   at rendered size (ibelick `fixing-accessibility`).

## 7. Storefront redesign map

| Route / surface | Change |
|---|---|
| **Home** | Rebuilt: (1) full-bleed hero stage, anchored bottom-left masthead + new specific copy, no glass; (2) single ruled service line (white-glove Kigali · atelier commissions · Miduha Center showroom) replacing 4-column feature strip; (3) featured collection as editorial composition (large piece + index rows with RWF prices); (4) category mosaic — asymmetric, mixed ratios, from the 5 room images; (5) material/craft story band (big media + specific copy, replaces Craftsmanship + Standard); (6) atelier invitation as inverted forest band with drafting image; (7) journal (2–3 real entries); (8) showroom/contact block with real siteConfig facts; (9) footer holds the only newsletter. Testimonials section deleted. |
| **Shop** | Ruled filter/sort rail (no pill overload), naked product tiles (image, name, RWF, real availability — no ratings/badges), honest empty/loading states (existing copy kept, restyled). |
| **PDP** | Large gallery first; structured spec definition list (materials/dimensions from DB only); price + availability + add-to-bag block; delivery/care facts; related products; **reviews UI removed** (no verified reviews exist) — replaced by nothing, not by a fake empty quote wall. |
| **Search / wishlist / cart / checkout / confirmation / tracking** | Keep every flow and server call; restyle to ruled rows, tabular numbers, clear totals; checkout slide pilot kept (functional); hero-style decorative glass removed; copy clarified (what happens after submit already honest — keep). |
| **Custom Atelier** | Re-sequenced journey: intro → what you can request → consultation process → inspiration/upload → requirements → contact → confirmation. Progressive disclosure on the form (grouped steps), mobile-first field order. Upload limits, validation, Turnstile untouched. |
| **About / Contact** | Editorial compositions from true facts only (Miduha Center, Kigali; phone/WhatsApp from siteConfig; no invented history, awards, or showroom photos beyond owned assets). |
| **Journal + article** | Publication layout: lead story with full-width image, index-style list, article page with readable measure (65ch), captions under images. No generic blog card grid. |
| **Header / nav / footer** | Hairline header, active link = rule/underline (not pill), icon buttons keep labels; footer = ruled multi-column index, contact block, single newsletter field. |
| **Loading / empty / error** | Structural skeletons (baseline-ui), one clear next action in every empty state, error pages keep recovery copy. |

## 8. Admin redesign map

| Area | Change |
|---|---|
| Shell | Graphite sidebar + paper content; nav active state = left rule, not filled pill; sticky header with search; mobile = drawer nav + bottom-safe actions. |
| Dashboard | Action-first ordering: (1) orders needing action (new/paid-not-started), (2) low-stock exceptions, (3) pending atelier enquiries, (4) compact revenue strip (only metrics backed by real data — keep existing honest metrics, drop decorative ones), (5) recent activity list. Metrics as ruled strip, not4 rounded cards. Charts only where `salesTrends` non-empty (currently empty → show honest "no trend data" instead of an empty chart). |
| Orders | Desktop: efficient ruled table (status dot+label, customer, total, payment, date, actions). **Mobile: purpose-built order cards** (status, ref, customer, total, quick actions) — no horizontal scroll. Detail page keeps tabs/notes. |
| Products | Browse = ruled table with thumb, name/SKU, price, stock, status, row actions; editor restructured into sections (identity → media → pricing → inventory → options → SEO) with sticky save bar; no one-flat-form. |
| Inventory / POs | Exceptions first (out/low), movement history as ruled list, PO status as text+dot, quantity controls sized for touch. |
| Enquiries | Project cards: customer, request summary, file count/thumbs (constrained height), status, date, next action. Long text clamped on mobile. |
| Media | Thumbnail grid with real dimensions in meta, search/filter, upload progress, selection state, destructive confirm via `ConfirmDialog`. |
| Reports / promotions / settings | Purpose-built minimal panels; destructive actions styled as danger + confirmed, never as ordinary nav buttons. |
| Tables everywhere | `min-w` scroll containers removed on mobile in favour of card rendering (orders, products, inventory, enquiries). |

## 9. Photography art direction

- Use only the owned set (35 JPEGs). Crops: hero 16:9/21:9 landscape; category mosaic mixes
  4:5 and 1:1; shop tiles fixed 4:5; PDP gallery 4:5 + detail 1:1; journal lead 3:2.
- Treatment: no global filter/duotone; consistent object-position (furniture centred-low);
  `loading="lazy"` below fold, explicit aspect boxes to kill layout shift; honest alt text
  naming the actual piece/room.
- No new stock imagery, no repeating one room photo across categories, no placeholder
  presented as inventory. If a slot lacks a real image, use a typographic panel — not a fake photo.

## 10. Motion rules (baseline-ui + fixing-motion-performance)

- Only state-explaining motion: nav/drawer feedback, image hover (subtle scale ≤1.03,
  transform-only), gallery crossfade, cart badge update, form validation reveal, dialog/drawer
  entrance (≤200ms ease-out), slide-to-confirm (existing, functional).
- No scroll-triggered reveals, no parallax, no perpetual animation, no spring everywhere.
- `prefers-reduced-motion`: final states rendered, hover zoom off, transitions ≤0.01ms.
- Liquid Glass: hero pilot removed (decorative); checkout slide retained (drives the commit);
  confirmation treatment simplified unless it explains state. WebGL budget: zero new contexts.

## 11. Acceptance mapping (brief §11 → where addressed)

1 identity → §3 thesis + forest/paper/Archivo system · 2 art direction → §3 · 3 compositions →
§6–7 per-page IA · 4 photography → §9 · 5 hierarchy → §4 type roles · 6 product presentation →
shop/PDP map · 7 journeys → keep-all-flows rule · 8 admin usefulness → §8 · 9 mobile → §6.8 +
admin cards · 10 a11y → §6.9 + skill rules · 11 no template → §2 removals executed in Phases 2–4 ·
12 no fabricated content → testimonials/ratings/reviews removal, copy rewrite, §9.

## 12. Components replaced vs retained

**Replaced:** eyebrow system; StarRating on cards/PDP; Testimonials; Standard (icon tiles);
duplicate NewsletterSection; hero glass; pill buttons/badges; bordered card shells;
MetricCard KPI cards; admin filter pills; orders mobile table; Cormorant display role;
beige token palette; banned copy strings (en/fr/sw).

**Retained (deliberately):** all API routes, D1/Drizzle schema, auth/RBAC/CSRF/rate-limit/
Turnstile/idempotency/pricing/inventory/audit logic; cart + wishlist persistence
(`dodox.*` keys untouched); checkout slide + P0.2 fix; field `role="alert"` a11y; i18n
structure and locale switcher; concept logo SVGs + replacement path; photography; loading/
error route skeletons (restyle only); admin API client and RBAC-scoped data hooks; OpenNext/
Cloudflare config; every existing route and feature.
