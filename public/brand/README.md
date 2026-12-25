# Xirel brand assets — official artwork integrated

> **Status: official.** The approved Concept A four-piece interlocking symbol and the
> final outlined **Xirel Furniture wordmark** were supplied as vector artwork
> (source copies preserved in `ref-assets/logos/`: `xirel-furniture-symbol.svg`,
> `xirel-furniture-logo-monochrome.svg`, `xirel-furniture-logo (1).svg`,
> `xirel-furniture-logo-preview-ivory.png`). The files below are derived from that
> artwork and are what the application serves. The temporary geometric
> reconstruction has been replaced.

## Files

| File | Purpose | Consumed by |
| --- | --- | --- |
| `xirel-symbol.svg` | Official full-colour artwork (timber fills + grain, viewBox `195 0 410 365`). Docs, print, previews, light surfaces. | Reference / `<img>` |
| `xirel-symbol-mono.svg` | Official monochrome silhouette (single fill, mask-compatible). Recolourable via CSS `mask-image`. | `components/ui/logo.tsx` |
| `xirel-wordmark-mono.svg` | Official **outlined** wordmark ("XIREL" / "F U R N I T U R E", viewBox `13 387 776 190`). Mask-compatible. | `components/ui/logo.tsx` |
| `../../app/icon.svg` | Browser icon: ivory silhouette on timber square, geometry from the official mono symbol. | Next.js App Router (`app/icon.svg`) |

All silhouettes are derived from the official monochrome export, so they always
stay in sync with the approved artwork.

## Wordmark

`components/ui/logo.tsx` renders the wordmark as a CSS mask over `currentColor`
(the mono wordmark file), so it follows light/dark text tokens and the accent
hover state exactly like the symbol does. `siteConfig.wordmark` /
`siteConfig.wordmarkSuffix` remain the text fallbacks for metadata (OG, titles)
and must stay in sync with the artwork.

## Replacement procedure (future artwork revisions)

1. Export the revised symbol/wordmark as SVG, transparent background, outlined
   paths (no text, no fonts).
2. For the symbol: keep viewBox `195 0 410 365` (ratio ≈ 112:100 — the `Logo`
   component sizes the symbol mask box to `h-9 w-10` / `h-7 w-8`; adjust those
   classes only if the ratio changes materially).
3. For the wordmark: keep the two-line lockup; update the `aspectRatio` in
   `logo.tsx` (`776 / 190`) if the viewBox changes.
4. Re-derive `app/icon.svg` (ivory `#F3EFE5` silhouette on `#292820` square).
5. No other application code references these files: both marks go through CSS
   masks with `currentColor`, so they automatically follow light/dark tokens.

## Legacy

`scripts/dev/xirel-symbol-gen.mjs` generated the **temporary** reconstruction and
is kept only for provenance; it no longer drives the served artwork.
`scripts/dev/xirel-compare.mjs` compares renders against the preview PNG.
