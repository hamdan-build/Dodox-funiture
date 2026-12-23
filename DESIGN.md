---
version: alpha
name: Xirel Furniture
description: Natural Modern Atelier system for Xirel Furniture — warm ivory canvas, deep timber ink, one restrained oak accent, editorial display type over readable body text.
colors:
  ivory: "#f3efe5"
  parchment: "#fbf8f1"
  shell: "#f1e9db"
  ink: "#292820"
  ink-soft: "#4c443a"
  muted: "#6f6453"
  fg-subtle: "#776b58"
  line: "#ded2be"
  border-input: "#d4c5ae"
  oak: "#a17a50"
  primary: "#8a6540"
  forest: "#3d4a3a"
  peach: "#f3e1d1"
  peach-ink: "#5e4530"
  error: "#8a2d1e"
  error-bg: "#fbeae6"
  success: "#1f542b"
  success-bg: "#e8f4eb"
  warning: "#6e4b16"
  warning-bg: "#fbf2df"
  info: "#1e486b"
  info-bg: "#e8f0f7"
  focus: "#8a6540"
typography:
  display:
    fontFamily: Cormorant Garamond
    fontSize: 3.35rem
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: -0.015em
  display-lg:
    fontFamily: Cormorant Garamond
    fontSize: 4.4rem
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: -0.02em
  eyebrow:
    fontFamily: Inter
    fontSize: 0.6875rem
    fontWeight: 500
    letterSpacing: 0.22em
  lede:
    fontSize: 0.96875rem
    lineHeight: 1.7
  sans:
    fontFamily: Inter
motion:
  interactive:
    duration: 200ms
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
  editorial:
    duration: 380ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  reveal:
    duration: 700ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
rounded:
  sm: 0.25rem
  full: 2147483647px
omitted:
  - section: spacing
    reason: "No named spacing scale in the repository; gutters and rhythm come from Tailwind's active scale at call sites, constrained by .container-shell in @app/globals.css"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.ivory}"
  button-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ivory}"
  input:
    backgroundColor: "{colors.parchment}"
    textColor: "{colors.ink}"
  card:
    backgroundColor: "{colors.parchment}"
    textColor: "{colors.ink}"
  badge-peach:
    backgroundColor: "{colors.peach}"
    textColor: "{colors.peach-ink}"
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

Xirel Furniture sells handcrafted furniture for modern Rwandan homes from one atelier in Kigali — solid hardwood, considered pieces, white-glove delivery. The design thesis is **Natural Modern Atelier**: calm, architectural, warm, premium, timeless. The interface should feel like a quiet showroom in timber and ivory, not a marketplace.

The identity is the approved four-piece interlocking symbol: four constructed forms read as joinery, and the negative space carries the balance. The mark is never redrawn, replaced with a monogram or generic icon, or illustrated with literal wood grain. Temporary vectors and the replacement procedure live in `@public/brand/README.md`; the wordmark pairs the display face with a tracked "FURNITURE" line at the eyebrow scale.

Photography is the primary surface material: natural timber, real interiors, warm daylight. Images carry the brand; UI chrome stays quiet around them.

## Colors

The canvas is warm ivory; cards and inputs lift one step to parchment; primary text and dark anchors are deep timber (the `ink` tokens). `oak` is the brand's single accent hue — it may appear as large decorative surfaces and chart fills, while interactive text, borders, and focus use `primary`, its text-safe depth on ivory. `peach` marks selected and highlighted states, `forest` is the natural secondary for quiet emphasis. Every status color pairs its background and border tokens from `@app/globals.css` with the foreground listed here.

One accent per view: if an accent-filled control is present, other controls on that screen use outline, light, ghost, or link treatments.

## Themes

Dark theme values (applied on `.dark`) are the exact alternates for the tokens above:

| Token | Dark value |
| --- | --- |
| ivory | `#171512` |
| parchment | `#211e19` |
| shell | `#2b261f` |
| ink | `#f4eee4` |
| ink-soft | `#c9bdab` |
| muted | `#a99b87` |
| fg-subtle | `#8d8170` |
| line | `#514638` |
| border-input | `#514638` |
| oak | `#c49a68` |
| primary | `#c49a68` |

| forest | `#94c59e` |
| peach | `#382b1e` |
| focus | `#c49a68` |

Dark mode preserves the same hierarchy — surfaces stay warm charcoal, never blue-black, and the accent lifts so contrast holds on dark canvases.

## Typography

Display type is Cormorant Garamond (`display`, `display-lg`) for hero and section headlines: editorial, high-contrast, unhurried. Everything functional — navigation, body, labels, tables, forms — is Inter (`sans`).

`eyebrow` is the smallest type in the system; no interface text may render below that scale. Uppercase tracked labels use the eyebrow scale, secondary sentences use `lede`, and running body copy uses the sans default. Numerals that align in columns — prices, quantities, order IDs — use tabular figures.

## Layout

Content sits in the shared `.container-shell` (`@app/globals.css`), centered, with responsive gutters; sections use vertical rhythm from Tailwind's spacing scale rather than ad-hoc margins. Layouts are mobile-first: every storefront route must work at phone width, navigation collapses to the mobile chrome, and multi-column grids step down before they compress.

Dense data — admin tables above all — scrolls horizontally inside its own region instead of shrinking columns or type. Interactive targets stay within the established button and input sizing; they never shrink below the small button size.

## Elevation & Depth

Depth is restrained to the three named shadow levels in `@app/globals.css`: cards sit on the card shadow, transient surfaces (drawers, popovers) use elevated, dialogs use modal. Do not stack decorative shadows or add glows. On photography, depth comes from a timber scrim behind text instead of shadow.

## Shapes

Corners are square by default; `rounded-sm` is reserved for compact icon controls, `rounded-full` for pills, avatars, and status dots. Borders are single-pixel lines from the `line` and `border-input` tokens — no heavy outlines. Focus is always visible: the `focus` token as an outline with offset on `:focus-visible`, never removed to "clean up" a surface.

## Motion & Micro-interaction

Motion explains state, nothing else: `interactive` for hover and press feedback, `editorial` for link and image emphasis, `reveal` for one-shot entrance fades. Reveals play once — never on every scroll event, never as parallax or scroll-driven scripting. The global `prefers-reduced-motion` override in `@app/globals.css` freezes all of it and must keep working.

Liquid Glass is an accent, not a language. It is allowed only on the named pilots — the hero over-image call to action, the checkout slide-to-confirm, and a single order-confirmation transition — and must fall back to a plain CSS treatment when WebGL is unavailable or reduced motion is requested. It never becomes the default button, card, or chrome treatment.

## Voice & Content Strategy

Copy is calm, precise, and factual. Social proof is never manufactured: no invented reviews, ratings, counts, awards, or scarcity. Customer-facing identity strings — name, contact, WhatsApp — come from the single site configuration (`@data/site.ts`); internal system names never appear in the storefront.

## Components

The logo renders from the mono silhouette through a CSS mask so it inherits text color and survives light, dark, and monochrome contexts; swap the artwork file, not the component (procedure in `@public/brand/README.md`). Buttons carry the accent only in their primary variant; inputs are always labelled, take their border from `border-input`, switch to the `focus` token on focus, and report errors with status foreground plus border, never color alone. Cards use the `card` component tokens. Status indicators include text, not only color. Tables keep a minimum width inside a horizontal scroll region. Product imagery uses responsive Next Image with descriptive alt text of the piece itself.

## Do's and Don'ts

- Do keep one accent per view; don't introduce a second accent hue alongside it.
- Do keep all type at or above the eyebrow scale; don't ship 9px or 10px text anywhere.
- Do source identity and contact strings from the site configuration; don't mention DODOX or internal system names in customer-facing UI.
- Do use natural-material photography of timber, interiors, and warm light; don't use unrelated stock, or invent reviews, counts, awards, or scarcity.
- Do confine Liquid Glass to the named pilots; don't apply it to product cards, dense tables, long-form content, ordinary forms, photography, every button, or every modal.
- Do honor `prefers-reduced-motion`; don't add scroll-driven animation, parallax, or offscreen motion that plays gratuitously.
