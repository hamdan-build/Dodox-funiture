# DODOX Design System, Dark Mode & Multilingual Architecture

This document defines the semantic token system, SSR-safe `light` | `dark` | `system` theme engine, WCAG 2.2 AA contrast pairings, and multilingual (`en`, `fr`, `sw`) architecture shared across the public DODOX Storefront and the Admin Portal.

---

## 1. Semantic Token Architecture (`app/globals.css`)

All colours, borders, elevation shadows, status pills, and interactive states are authored as CSS custom properties in `app/globals.css` and exposed to Tailwind CSS v4 via `@theme inline` and `@custom-variant dark (&:where(.dark, .dark *))`.

### 1.1 Surface & Text Hierarchy

| Semantic Token | Light Mode (`:root`) | Dark Mode (`html.dark`) | Primary Usage |
| --- | --- | --- | --- |
| `--bg-canvas` | `#fbf9f5` | `#12100e` | Page background canvas |
| `--bg-card` | `#f5f0e8` | `#1a1714` | Cards, panels, tables, modals |
| `--bg-raised` | `#ede6db` | `#221e1a` | Table headers, secondary panels |
| `--bg-subtle` | `#efeae2` | `#1f1b17` | Muted editorial sections & chips |
| `--bg-input` | `#ffffff` | `#161310` | Form inputs, selects, textareas |
| `--bg-hover` | `#e7dfd2` | `#2a2520` | Interactive row & button hover |
| `--bg-active` | `#ddd3c3` | `#332d27` | Active/pressed surface |
| `--bg-selected` | `#efe4d4` | `#2e261e` | Unread / selected row highlight |
| `--fg-primary` | `#1c1916` | `#f4efe8` | Primary body & display typography |
| `--fg-secondary` | `#3a342e` | `#d5ccc0` | Secondary editorial copy |
| `--fg-muted` | `#635a50` | `#a99f92` | Captions, table headers, labels |
| `--accent` | `#7c5632` | `#d2a679` | Brand bronze interactive accent |
| `--fg-on-accent` | `#fbf9f5` | `#17130f` | Text over `--accent` fills |

All 28 foreground/background semantic pairs in both Light and Dark palettes are verified to pass **WCAG 2.2 AA** (`5.52:1` to `15.79:1` contrast ratios).

### 1.2 Immutable Photographic & Admin Sidebar Tokens

Certain surfaces intentionally remain dark in **both** Light and Dark themes so photographic hero imagery and the dark espresso Admin sidebar never wash out or invert:

- `bg-espresso` (`#1c1916`) & `text-cream` (`#fbf9f5`) — Hero overlays, room cards, bespoke atelier banner overlays, and media badge overlays over photography.
- `bg-olive` (`#2c3329`) & `text-cream` (`#fbf9f5`) — Signature editorial olive band (`AtelierPromo` and `/about#white-glove`).
- `bg-sidebar`, `bg-sidebar-hover`, `bg-sidebar-active`, `text-fg-sidebar`, `text-fg-sidebar-muted`, `text-fg-sidebar-accent`, `border-border-sidebar` — Fixed espresso Admin Portal navigation rail.

### 1.3 Semantic Status & Motion Tokens

- Status pills (`--status-success-*`, `--status-warning-*`, `--status-error-*`, `--status-info-*`, `--status-neutral-*`) provide dedicated background, border, and foreground triples tuned separately for Light and Dark surfaces.
- `@media (prefers-reduced-motion: reduce)` disables non-essential animations and smooth-scroll transitions globally.

---

## 2. Zero-Flicker Theme Engine (`light` | `dark` | `system`)

- **Configuration (`lib/theme/config.ts`):**
  - Cookie: `dodox_theme` (`SameSite=Lax; Path=/; Max-Age=31536000`)
  - Storage key: `dodox-theme`
  - Synchronous pre-paint script (`THEME_INIT_SCRIPT`) injected into `<head>` in `app/layout.tsx` resolves `localStorage` → `dodox_theme` cookie → `window.matchMedia("(prefers-color-scheme: dark)")` before first paint, toggling `document.documentElement.classList.toggle("dark", isDark)` and setting `document.documentElement.style.colorScheme`.
- **Server Reader (`lib/theme/server.ts`):** Reads `dodox_theme` on the server so SSR knows the initial preference without hydration mismatch.
- **Client Provider (`components/providers/theme-provider.tsx`):** Exposes `useTheme()` (`preference`, `resolvedTheme`, `setPreference`), syncs both `localStorage` and the `dodox_theme` cookie, and subscribes to OS `prefers-color-scheme` changes whenever `preference === "system"`.
- **UI Control (`components/ui/theme-switcher.tsx`):** Accessible `compact` and `segmented` theme switchers mounted in Storefront desktop/mobile chrome, footer, Admin topbar, and Admin auth screens.

---

## 3. Multilingual Architecture (`en` | `fr` | `sw`)

### 3.1 Supported Locales (`lib/i18n/config.ts`)

| Code | Native Label | Intl Tag | Region Focus |
| --- | --- | --- | --- |
| `en` | English | `en-RW` | Default storefront & admin language |
| `fr` | Français | `fr-RW` | Francophone Rwanda & Great Lakes |
| `sw` | Kiswahili | `sw-KE` | East African Community (`sw-RW` / `sw-TZ` / `sw-KE`) |

### 3.2 Resolution Order & Persistence

1. **`dodox_locale` cookie** (`lib/i18n/server.ts` on SSR; `I18nProvider` on client)
2. **`Accept-Language` HTTP header negotiation** (`negotiateAcceptLanguage()` parses quality weights `q=` and base language subtags such as `fr-FR -> fr`, `sw-TZ -> sw`)
3. **Default fallback:** `en`

Switching languages via `<LanguageSwitcher />` updates client state immediately, persists `localStorage["dodox.locale"]` + `dodox_locale` cookie, updates `<html lang="...">`, and triggers `router.refresh()` so all Server Components and `generateMetadata()` re-render in the selected language without losing client state or URL query parameters.

### 3.3 Compile-Time Dictionary Parity & Formatting

- `lib/i18n/dictionaries/en.ts` defines the canonical `Dictionary` type (`Widen<typeof enDictionary>`).
- `lib/i18n/dictionaries/fr.ts` (`frDictionary: Dictionary`) and `lib/i18n/dictionaries/sw.ts` (`swDictionary: Dictionary`) are strictly type-checked by TypeScript (`npm run typecheck`) and verified by Vitest for 100% key and `{placeholder}` parity across all 1,631 leaf entries.
- `lib/i18n/format.ts` provides locale-aware integer `RWF` currency formatting (`formatCurrencyRwf`, `formatCurrencyRwfShort`), date/time formatting (`formatLocalizedDate`, `formatLocalizedDateTime`, `formatRelativeTime`), and number formatting.
- `lib/validation.ts` provides `createCheckoutSchema(v)`, `createAtelierSchema(v)`, `createContactSchema(v)`, and `createTrackOrderSchema(v)` so client forms surface localized validation messages while backend API payload keys, slugs, SKUs, and integer RWF amounts remain 100% canonical and untouched.

### 3.4 Future Optional URL-Prefix Routing (`/[locale]/...`)

Because all components consume `getServerI18n()` (Server Components) or `useI18n()` (Client Components) and never hardcode English copy, migrating to optional URL-prefixed routes (`/en/shop`, `/fr/shop`, `/sw/shop`) requires only:
1. Adding Next.js middleware to map `/[locale]/*` into the `dodox_locale` request header/cookie while keeping `/api/*` and `/admin/*` unprefixed.
2. Wrapping public storefront routes under `app/[locale]/` and emitting `alternates.languages` (`hreflang`) in `lib/seo.ts`.
