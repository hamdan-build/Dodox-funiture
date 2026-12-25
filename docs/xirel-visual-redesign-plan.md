# Xirel Visual Redesign Plan — Reference-Led Rebuild

Companion to `docs/design-reference-audit.md` (all observations cited there). This plan decides,
per surface: what we **retain**, what reads **generic/AI-template**, where current work **conflicts
with the references**, what is **inconsistent**, what is **must-preserve**, and where we
**redesign instead of patch**. Execution proceeds Phase 1→5 after this document; this is not a stop point.

Brand constant: **XIREL only** — FURNEXA/STOQO are visual references, never identity. Copy, prices,
products, metrics, people, and offers come only from Xirel's real data/config/content.

---

## 1. Retain (already correct — keep as-is or restyle-only)

| Surface | Why retained |
|---|---|
| All auth, RBAC + server authz, CSRF, rate limiting, Turnstile, order/payment integrity, inventory transactions, D1 schema/IDs/bindings, R2, media upload security, product/customer management, APIs | Untouchable per brief. |
| `dodox_*` identifiers (`dodox_admin_session`, `dodox_theme`, `dodox_locale`, `dodox.cart.v1`, `dodox.wishlist.v1`) + `store-hydrator` pattern (`skipHydrator`) | Sanctioned by `tests/p6-cross-module-workflow.test.ts`; hydration issue (1) is fixed — do not regress. |
| Checkout slide-to-confirm with deferred-reject `onConfirm` + `aria-valuenow ≥90` gate | Issue (2) fixed; P0 preservation. |
| Admin auth pages' own `generateMetadata` (login/forgot/reset/bootstrap, noindex, distinct titles) | Issue (4) verified fixed this round. |
| Cart/wishlist persistence tests (`tests/cart-wishlist-persistence.test.ts`) | Regression net for issue (1). |
| Shop: filters, sort, RWF pricing, availability display, empty/loading states, pagination | Functionality preserved; only presentation changes. |
| PDP configuration: materials, finish, upholstery, dimensions, availability, add-to-cart, wishlist, specs, related products | No spec invention; gallery re-composition only. |
| Every form + validation rule on cart/wishlist/checkout/confirmation/tracking/about/contact/custom-atelier/journal | Presentation-only redesign. |
| Homepage8-section *inventory* of real content (hero, featured, rooms, craftsmanship, atelier promo, journal, showroom) | Content is real; composition is what changes. |
| Real proof points: Sustainable timber sourcing · Kiln-dried joinery · 10-year structural warranty | Published claims; usable as the stat row (no numbers added). |
| Journal (4 real entries) + category taxonomy (Room Stories / Material Studies / Care & Longevity) | Real content for blog-card treatment. |
| Mobile card pattern for orders/products/atelier-enquiries (`<ul>` + `hidden sm:block` table) | Works; extend pattern to other admin tables in Phase 3. |
| `sidebar-theme.test.ts` contrast pins (≥7/≥4.5) | If sidebar surface changes, re-pin **with** tests, never weaken contrast. |
| Liquid Glass pilots ONLY on checkout + order-confirmation; `search-overlay`/`drawer` micro-blur | Brief allows keeping what earns its cost; focus-ring issue (5) still open → fix ring to `--focus-ring` token. |
| Token *names* in `globals.css` (paper/ink/hairline/forest + espresso/cream/olive anchors) | Token rename would churn every file; re-point **values** to reference-derived palette instead. |
| i18n structure (en/fr/sw dictionaries) + all join-free homepage keys | Extend keys as needed; never break joins. |
| Approved four-piece interlocking symbol | Never replace with other concepts. |

## 2. Generic / AI-template (current state fails the reference bar)

| Finding | Evidence | Fix |
|---|---|---|
| Hero = text-left/image-right split with eyebrow + two CTAs — the classic AI hero | `components/home/hero.tsx`; audit t=0–3 | Full-bleed photographic stage + staged entrance + lower-left anchored product/CTA cluster (redesign, §6) |
| Repeated equal card grids (rooms, featured, journal = same rhythm) | `components/home/{featured-products,curated-spaces,journal-preview}.tsx` | Section-to-section composition changes: carousel → editorial split → bordered grid → dark band → overlay cards (per audit rows) |
| Service strip = static ruled columns on every page | `components/layout/service-strip.tsx` | Single marquee announcement (real facts) on storefront; keep service detail where it earns space |
| Naked product cards without price/availability hierarchy | `components/catalog/product-card.tsx` (`aspect-[4/5]`, minimal meta) | Bordered-cell catalogue card: image zone, name, RWF price + compare (if real), availability line |
| Journal cards without overlay treatment | `components/home/journal-preview.tsx` | Image-led cards, bottom gradient, tag + title overlay |
| Dashboard KPIs/charts static; nav active state static | `app/admin/(dashboard)/page.tsx`, `components/admin/admin-shell.tsx` | Motions A–E (audit §B) |
| Footer not reference-grade (no oversized wordmark moment) | `components/layout/site-footer.tsx` | Dark footer, mega wordmark, real contact, newsletter if real |

## 3. Conflicts with the references (reference wins — change current)

| Current | Reference | Resolution |
|---|---|---|
| Bordered/shared-hairline grids avoided last round (anti-slop instinct) | FURNEXA Best Sellers + category cards **use** shared hairlines | Adopt bordered cells where the reference does (featured grid, category cards, shop grid) |
| Featured grid = 12-col asymmetric naked cards | Reference = equal bordered cells with meta zone | Rebuild featured as bordered3-col cells (desktop), stacked (mobile) |
| Dark sections limited (AtelierPromo light) | Reference alternates light ↔ full-bleed **dark** bands (promo, testimonials, footer) | Introduce dark bands: promo/showroom CTA + footer; alternate light/dark rhythm |
| Left-column hero copy | Reference = edge-anchored overlay copy on photo | Move copy onto the image |
| Centered stats without motion | Reference = count-up digit roll | Count-up for numeric claims only (non-numeric proof points stay static) |
| Admin theme fully espresso/paper editorial | STOQO = light operational (white cards, light gray canvas, near-black primaries, pastel statuses) | Dashboard adopts operational density + lightness **using Xirel tokens**; storefront stays editorial — one ecosystem, two conventions (explicitly allowed) |
| Static nav active state | Morphing lead/trail pill | Implement pill indicator (CSS transition; reduced-motion aware) |
| Instant route changes | Exit-fade + staggered enter | Page transition layer (Phase 4) |

## 4. Inconsistent (same concept, different treatment today)

1. **Radii**: tokens allow 2–10 px but surfaces use ad-hoc values → fix scale: 2 (chips), 4 (inputs/buttons), 6–8 (cards/panels), pill only for status badges.
2. **Status colors**: admin pills scattered → one pastel status set (success/warn/danger/info) from tokens, used by orders/products/inventory/enquiries.
3. **Section headings**: mixed sizes/tracking across home/shop/about/journal → one display scale (see DESIGN.md update), ghost-entrance applied uniformly.
4. **Tables**: orders/products/atelier have mobile cards; customers/newsletter/promotions/content/inventory×3/contact still `min-w-[720px]` scroll → extend mobile-card pattern everywhere (Phase 3).
5. **Buttons**: primary styles differ between storefront and admin → define both in DESIGN.md (editorial solid vs operational near-black) with shared height/density tokens.
6. **Images**: mixed aspect ratios across sections → deliberate ratios per role: hero 16:9/full-bleed, category 3:4, product cell 1:1, journal 4:3, editorial pair mixed (portrait + landscape).
7. **Focus rings**: system `--focus-ring` (#2e4636 / #9dbfa8) vs Liquid Glass hardcoded `#3291FF` → issue (5): override to token in `glass-button.tsx` + `glass-slide-to-confirm.tsx`.
8. **Header**: border-b shell vs reference borderless → single header spec (audit §A row2).

## 5. Must-preserve (hard gates)

- Everything in Retain §1 (functionality, security, identifiers, tests).
- D1 schema, migrations (0000×54 CREATE, no DROP), wrangler config, bindings, `.dev.vars` handling — **no DB resets, no prod config/secret changes, no commits/pushes/deploys this round.**
- No fabricated content: products, photos, reviews, ratings, testimonials, names, statistics, founding dates, awards, discounts, social handles, partnerships.
- No fake metrics: dashboard charts/KPIs show real data or honest empty states; count-up only for real values.
- Accessibility: keyboard paths, focus visibility (token ring), `prefers-reduced-motion`, touch targets, aria on icon buttons, existing a11y tests.
- Localization: en/fr/sw parity for any new copy key (update all three dictionaries together).
- SEO/metadata: per-page owners stay; no homepage metadata leakage (issue 4 stays fixed).
- The five tracked issues remain fixed after every phase (re-run tests each gate).
- Anti-slop (MengTo §13): no gradient blobs, bento-for-bento's-sake, glass panels beyond pilots, icon-tile rows, decorative blur, fake proof.
- Baseline-ui (ibelick): no gradients unless requested by reference (dark bands may use photo washes only), animate transform/opacity only, ≤200 ms feedback, ease-out, `text-balance` on display lines, `tabular-nums` on prices/KPIs, no `tracking-*` edits on existing type without DESIGN.md update, one accent per view, aria-label icon buttons.

## 6. Redesign instead of patch (full replacements planned)

| # | Surface | Approach |
|---|---|---|
| R1 | **Storefront header + mobile nav** | Rebuild `site-header.tsx` + `mobile-nav.tsx` to reference spec (borderless, uppercase links, scale/spacing, sticky behavior, active state, search/cart/wishlist icons, clean mobile sheet). |
| R2 | **Homepage composition** | Rebuild `app/page.tsx` + `components/home/*` as the reference rhythm: marquee → nav → full-bleed hero (staged entrance) → category carousel → featured bordered grid → editorial statement + asymmetric images → dark promo band → proof/stat row (count-up) → journal overlay cards → staggered image strip + floating CTA → showroom/membership-style band → footer CTA. Sections alternate composition; no two consecutive equal grids. |
| R3 | **Shop presentation** | Rebuild `catalog-view`/`filters-panel`/`product-card`/`product-grid` presentation (logic untouched): heading+intro, filter rail/sheet, bordered cells, price hierarchy, mobile filter sheet. |
| R4 | **PDP presentation** | Gallery-first layout (`product-gallery.tsx`): dominant gallery, purchase panel beside/below, trust row from real policies, spec accordions preserved. |
| R5 | **Remaining storefront routes** | cart, wishlist, checkout, confirmation, tracking, about, contact, custom-atelier, journal, article: consistent system, intentional empty states, forms untouched. |
| R6 | **Footer** | Dark, mega wordmark, real contact/newsletter/link columns. |
| R7 | **Admin shell (sidebar + header)** | Light operational restyle with Xirel tokens, morphing pill indicator (A), header spec (title/context/search/notifications/account/primary action), badge tooltips, responsive collapse. |
| R8 | **Admin overview** | KPI cards (count-up C), revenue trend (D), recent orders (E), inventory insights, needs-attention, top products — real data only from `dashboard.service.ts`; honest empties. |
| R9 | **Admin management pages** | Uniform table system (density, widths, statuses, actions, mobile cards) across products/orders/customers/inventory/purchases/suppliers/reports/settings + every admin route; reports get real charts from real data. |
| R10 | **Motion layer** | Storefront: hero entrance, section reveals (IO, one-shot), image reveals, product hover transitions, marquee, nav interactions. Dashboard: A–E. Shared: reduced-motion finals, no scroll-jacking, no layout thrash (ibelick fixing-motion-performance). |
| R11 | **DESIGN.md** | Rewrite from reference observations: palette (values), type scale, spacing, widths, ratios, grid, nav, buttons, cards, forms, tables, KPI, charts, empties, responsive, motion tokens — then `npx @google/design.md lint` + css-tailwind export must pass. |
| R12 | **Logo integration** | Compare `public/brand/*` temp SVGs vs `ref-assets/logos/*` official artwork; integrate final wordmark (issue 3), document replacement path; keep four-piece symbol. |
| R13 | **Photography audit** | Map every image slot to real assets (35 JPEGs + hero); report missing/duplicated/mis-mapped images instead of inventing; consistent ratios; no hero reuse across sections. |

## 7. Skills applied (paths re-verified after re-clone)

- MengTo: `agent-skills/ui/no-ai-design-slop`, `agent-skills/ui/audit-ai-design-slop`, `agent-skills/web-design/image-first-grid-layout`, `agent-skills/web-design/build-awwwards-quality-sites`, `agent-skills/web-design/clean-minimal-beige-light-mode` (reference only — beige default rejected by brief) — `/tmp/ref-mengto`.
- ibelick: `skills/{improve-ui,baseline-ui,fixing-accessibility,fixing-motion-performance,fixing-metadata,create-design-md}` — `/tmp/ref-ibelick2`.
- Logo: `skills/logo-design/SKILL.md` — `/tmp/ref-logo` (identity rules for R12).
- Liquid Glass: keep pilots (checkout, confirmation) only; fix focus ring (issue 5); no new glass.

## 8. Phase gate plan

1. **Phase 1 — visual foundation**: palette/type/spacing/motion tokens in `globals.css`, primitives, DESIGN.md draft, logo integration. Gate: tsc, lint, design.md lint+export, tests.
2. **Phase 2 — storefront**: header → homepage (screenshots @1440/375) → shop → PDP → remaining routes → footer. Gate: capture suite all-200, overflow 0, console 0, tests.
3. **Phase 3 — dashboard**: shell → overview → management pages → reports. Gate: same + browser functional checks (auth'd).
4. **Phase 4 — motion**: A–E + storefront reveals, reduced-motion. Gate: performance rules (transform/opacity only), tests.
5. **Phase 5 — visual QA**: 1440/1024/768/390/375 × light/dark, compare vs reference frames, fix + recapture. Final report with honest gaps.

Working rules (from brief): no commit/push/merge/deploy; no DB/prod config changes; preserve working tree; disclose inaccessible tools (Firecrawl ✗, Threads403 ✗ — see audit §D); proceed through all phases after this plan; never invent evidence.
