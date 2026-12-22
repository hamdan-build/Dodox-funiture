export const SUPPORTED_THEMES = ["light", "dark", "system"] as const;
export type ThemePreference = (typeof SUPPORTED_THEMES)[number];
export type ResolvedTheme = "light" | "dark";

export const DEFAULT_THEME: ThemePreference = "system";
export const THEME_COOKIE_NAME = "dodox_theme";
export const THEME_STORAGE_KEY = "dodox-theme";

export function isValidThemePreference(value: unknown): value is ThemePreference {
  return (
    typeof value === "string" &&
    (SUPPORTED_THEMES as readonly string[]).includes(value)
  );
}

/**
 * Synchronous pre-paint script injected into <head> so `html.dark` and
 * `data-theme` are resolved before first paint (zero FOUC, zero white flash).
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k=${JSON.stringify(
  THEME_STORAGE_KEY,
)},c=${JSON.stringify(
  THEME_COOKIE_NAME,
)};var m=document.cookie.match(new RegExp("(?:^|; )"+c+"=([^;]*)"));var saved=(m?decodeURIComponent(m[1]):null)||localStorage.getItem(k)||"system";if(saved!=="light"&&saved!=="dark"&&saved!=="system"){saved="system";}var sys=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";var resolved=saved==="system"?sys:saved;var d=document.documentElement;d.classList.toggle("dark",resolved==="dark");d.dataset.theme=saved;d.dataset.resolvedTheme=resolved;d.style.colorScheme=resolved;}catch(e){}})();`;
