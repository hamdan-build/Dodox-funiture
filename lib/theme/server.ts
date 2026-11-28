import { cookies } from "next/headers";
import {
  DEFAULT_THEME,
  isValidThemePreference,
  THEME_COOKIE_NAME,
  type ThemePreference,
} from "./config";

export async function getRequestThemePreference(): Promise<ThemePreference> {
  try {
    const store = await cookies();
    const raw = store.get(THEME_COOKIE_NAME)?.value;
    if (isValidThemePreference(raw)) {
      return raw;
    }
  } catch {
    // Static generation or non-request context fallback
  }
  return DEFAULT_THEME;
}
