---
version: alpha
name: Xirel Furniture
description: "Reference-led editorial retail system for Xirel Furniture — warm paper canvas, near-black ink, deep-forest action accent, Archivo display over Inter body; hairline structure, bordered catalogue cells, full-bleed photographic stages, and a light operational admin shell."
colors:
  paper: "#faf9f5"
  surface: "#ffffff"
  shell: "#f3f1ea"
  sand: "#eae7dd"
  ink: "#191813"
  ink-soft: "#4a473f"
  muted: "#6e6a5f"
  fg-subtle: "#7b776b"
  line: "#e3dfd4"
  line-strong: "#c6c1b2"
  border-input: "#d8d4c8"
  primary: "#2e4636"
  primary-hover: "#24382b"
  accent-subtle: "#e7ede8"
  accent-ink: "#24382b"
  band: "#1c231d"
  sidebar: "#ffffff"
  error: "#8a2d1e"
  error-bg: "#fbeae6"
  success: "#1f542b"
  success-bg: "#e8f4eb"
  warning: "#6e4b16"
  warning-bg: "#fbf2df"
  info: "#1e486b"
  info-bg: "#e8f0f7"
  focus: "#2e4636"
typography:
  display:
    fontFamily: Archivo Variable
    fontSize: 3.5rem
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: -0.02em
  display-lg:
    fontFamily: Archivo Variable
    fontSize: 5rem
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: -0.025em
  meta:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: 500
  lede:
    fontSize: 1rem
    lineHeight: 1.7
  sans:
    fontFamily: Inter
motion:
  interactive:
    duration: 150ms
    timingFunction: ease-out
  entrance:
    duration: 500ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
rounded:
  sm: 2px
  lg: 3px
  xl: 4px
  full: 2147483647px
omitted:
  - section: spacing
    reason: "No named spacing scale in the repository; gutters and rhythm come from Tailwind's active scale at call sites, constrained by .container-shell in @app/globals.css"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
  button-dark:
    backgroundColor: "{colors.ink}"
    textColor: "#faf9f5"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
  badge-accent:
    backgroundColor: "{colors.accent-subtle}"
    textColor: "{colors.accent-ink}"
  badge-success:
    backgroundColor: "{colors.success-bg}"
    textColor: "{colors.success}"
  badge-warning:
    backgroundColor: "{colors.warning-bg}"
    textColor: "{colors.warning}"
  badge-error:
    backgroundColor: "{colors.error-bg}"
    textColor: "{colors.error}"
  badge-info:
    backgroundColor: "{colors.info-bg}"
    textColor: "{colors.info}"
  icon-button:
    rounded: "{rounded.sm}"
  breadcrumbs:
    textColor: "{colors.muted}"
  field-label:
    textColor: "{colors.ink-soft}"
---

## Overview

Xirel Furniture sells contemporary retail pieces and custom commissions from the Miduha Center showroom in Kigali. The design thesis is **The Atelier Index**: the site reads like an architecture practice's index of projects and materials — ruled structure, confident grotesque signage, honest product data, photography supplying all the warmth. Paper and ink, not beige and gilt.

The identity is the approved four-piece interlocking symbol: four constructed forms read as joinery, and the negative space carries the balance. The mark is never redrawn, replaced with a monogram or generic icon, or illustrated with literal wood grain. Temporary vectors and the replacement procedure live in `@public/brand/README.md`.

Photography is the primary surface material: warm natural-light interiors and honest studio product shots. Images carry the brand; UI chrome stays quiet around them.

## Colors

The canvas is warm white paper; panels lift to white; primary text is near-black ink. `primary` is the single action accent — a deep forest green used for links, buttons, focus, and active states. Inverted editorial bands use `band`/`ink` with paper text. The admin shell uses a white `sidebar` against paper content — the reference light operational tool, not storefront decoration; the active nav item is marked by a moving `sand` pill (motion `nav-indicator` below). Every status color pairs its background and border tokens from `@app/globals.css` with the foreground listed here.

One accent per view: if an accent-filled control is present, other controls on that screen use outline, light, ghost, or link treatments. Gold, bronze, and beige fills are not part of this system.

## Themes

Dark theme values (applied on `.dark`) are the exact alternates for the tokens above:

| Token | Dark value |
| --- | --- |
| paper | `#15140f` |
| surface | `#1e1d17` |
| shell | `#26251e` |
| sand | `#302e26` |
| ink | `#f1efe7` |
| ink-soft | `#c6c2b4` |
| muted | `#9d9784` |
| fg-subtle | `#87816f` |
| line | `#33312a` |
| border-input | `#3b3931` |
| primary | `#9dbfa8` |
| primary-hover | `#b5d2be` |
| accent-subtle | `#24302a` |
| band | `#1e1d17` |
| sidebar | `#1a1914` |
| focus | `#9dbfa8` |

Dark mode preserves the same hierarchy — warm charcoal, never blue-black — and the accent lifts to a light forest so contrast holds on dark canvases.

## Typography

Display type is Archivo Variable (`display`, `display-lg`): expanded, semibold, tight — signage for page titles, section leads, and editorial moments. Everything functional — navigation, body, prices, forms, tables, admin — is Inter (`sans`). Two families maximum; hierarchy comes from scale, weight, and width, not extra faces.

No text renders below `meta` (12px). Body labels are sentence case; tracked uppercase is reserved for navigation links, eyebrows, marquee items, and micro-labels at 10–12px with 0.14–0.18em tracking (observed in both references). Numerals that align in columns — prices, quantities, order IDs — use tabular figures. Headings use balance wrapping; body copy uses pretty wrapping.

## Layout

Content sits in the shared `.container-shell` (`@app/globals.css`, 1400px), centered, with responsive gutters; sections are separated by hairline rules and type, not by floating cards. Vertical rhythm varies by job — dense index sections alternate with full-bleed media stages. Layouts are mobile-first: every storefront route must work at phone width, navigation collapses to the mobile chrome, and multi-column grids step down before they compress.

Dense data — admin tables above all — converts to purpose-built cards at phone width instead of shrinking columns or type. Interactive targets stay within the established button and input sizing; they never shrink below the small button size.

## Elevation & Depth

Storefront surfaces are flat: `shadow-card` is `none`, structure comes from hairline borders (`line`). Elevation exists only for genuinely layered UI — modals, drawers, menus (`shadow-elevated`, `shadow-modal`). Decorative shadows, glows, and stacked borders are not used.

## Shapes

Controls use the near-square radius scale (`sm` 2px → `xl` 4px); media and sections are square. `full` is reserved for status dots, avatars, and true pills (statuses, tags, filters). Rounded-rectangle-everything and nested rounded containers are not part of this system.

## Motion & Micro-interaction

Motion explains state only, on compositor properties (transform, opacity). Interaction feedback is 150ms ease-out. Entrances are a single 500ms `cubic-bezier(0.22, 1, 0.36, 1)` reveal; homepage sections reveal one-shot via IntersectionObserver (`[data-reveal]`); the hero stages image → wordmark → copy with animation-delay; report bars grow from the axis (`grow-bar`, scaleX); KPI figures count up once on viewport entry (`CountUp`, ease-out, skipped under reduced motion); the admin nav indicator slides between items with a lead position / trailing height settle; routes cross-fade with a 150ms exit lift and 240ms enter (`::view-transition-*`, `experimental.viewTransition`). The announcement marquee loops linearly (38s) and freezes under `prefers-reduced-motion`, which also renders all final states immediately. No scroll-jacking, no parallax, no spring on ordinary state changes.

Liquid Glass is used only where it drives a real interaction (the checkout slide-to-confirm); decorative glass overlays are not part of this system.

## Voice & Content Strategy

Copy is specific to the business: real materials, real delivery areas, real showroom facts. Generic luxury claims ("Furniture That Makes Every Space Feel Like Home", "Redefine Your Living Space", "Featured Masterpieces"), superlatives without proof, and invented testimonials, ratings, or review counts are prohibited. Empty states state the situation and offer one clear next action.

## Components

Buttons are sentence-case labels on the `primary` (forest) or `ink` treatments; icon-only buttons carry accessible names. Inputs are white with `border-input`, focus via `border-input-focus` and the global focus ring; labels are `field-label` (13px, sentence case) and errors render inline with `role="alert"`. Product tiles are bordered catalogue cells (hairline box, inset image zone, quiet type: category line, name, subtitle, price, real availability) with the add action persistent, never hover-only; category rails use the same bordered portrait cells on a snap track. The storefront header is a borderless 64px bar (transparent over the home hero until scroll) with tracked uppercase links and an underline active state. The footer is dark in both themes (`.footer-inverse` token scope) with an oversized wordmark. Badges use the `badge-*` status pairs or the accent-subtle pair; they mark real status, not decoration. Status is communicated by text first, color second.

## Do's and Don'ts

- Do separate sections with hairline rules, type, and full-bleed photo/dark bands; borders belong to catalogue cells, tables, and genuinely framed tools — not to every block.
- Do keep one forest accent per view; chart tints (`chart-1`, `chart-2`) are the only data colors; don't add gold, bronze, or gradient accents.
- Do set body labels at 12px+ sentence case; use tracked uppercase only for nav, eyebrows, and micro-labels at 10–12px; don't track arbitrary headings.
- Do show only verifiable proof (real availability, real prices, real contact facts); don't display sample reviews, star ratings, or testimonials as authentic.
- Do keep motion ≤150ms for interaction, entrances ≤500ms, and everything reduce-motion safe; don't add scroll-jacking or parallax.
- Do preserve the approved four-piece symbol and its temporary-status documentation; don't redesign the logo.
