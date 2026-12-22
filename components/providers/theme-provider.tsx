"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_THEME,
  isValidThemePreference,
  THEME_COOKIE_NAME,
  THEME_STORAGE_KEY,
  type ResolvedTheme,
  type ThemePreference,
} from "@/lib/theme/config";

interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (next: ThemePreference) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: DEFAULT_THEME,
  resolvedTheme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
});

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyResolvedTheme(
  preference: ThemePreference,
  resolved: ResolvedTheme,
) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.dataset.theme = preference;
  root.dataset.resolvedTheme = resolved;
  root.style.colorScheme = resolved;

  const meta = document.querySelector('meta[name="theme-color"]:not([media])');
  if (meta) {
    meta.setAttribute("content", resolved === "dark" ? "#171512" : "#f7f2e8");
  }
}

function persistThemePreference(preference: ThemePreference) {
  if (typeof document !== "undefined") {
    document.cookie = `${THEME_COOKIE_NAME}=${encodeURIComponent(preference)}; path=/; max-age=31536000; SameSite=Lax`;
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Ignore storage quota / privacy mode restrictions
  }
}

export function ThemeProvider({
  initialTheme = DEFAULT_THEME,
  children,
}: {
  initialTheme?: ThemePreference;
  children: ReactNode;
}) {
  const [theme, setThemeState] = useState<ThemePreference>(initialTheme);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    initialTheme === "dark" ? "dark" : "light",
  );

  useEffect(() => {
    let preferred: ThemePreference = initialTheme;
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (isValidThemePreference(stored) && initialTheme === DEFAULT_THEME) {
        preferred = stored;
      }
    } catch {
      // Ignore storage restrictions
    }

    const nextResolved: ResolvedTheme =
      preferred === "system" ? getSystemTheme() : preferred;
    setThemeState(preferred);
    setResolvedTheme(nextResolved);
    applyResolvedTheme(preferred, nextResolved);
  }, [initialTheme]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      if (theme === "system") {
        const sys: ResolvedTheme = media.matches ? "dark" : "light";
        setResolvedTheme(sys);
        applyResolvedTheme("system", sys);
      }
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [theme]);

  const setTheme = useCallback((next: ThemePreference) => {
    const resolved: ResolvedTheme = next === "system" ? getSystemTheme() : next;
    setThemeState(next);
    setResolvedTheme(resolved);
    applyResolvedTheme(next, resolved);
    persistThemePreference(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, resolvedTheme, setTheme, toggleTheme }),
    [theme, resolvedTheme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
