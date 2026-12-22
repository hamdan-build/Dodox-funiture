"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_LOCALE,
  formatCurrencyRwf,
  formatCurrencyRwfShort,
  formatLocalizedDate,
  formatLocalizedDateTime,
  formatLocalizedNumber,
  formatRelativeTime,
  getDictionary,
  interpolate,
  LOCALE_COOKIE_NAME,
  LOCALE_DEFINITIONS,
  LOCALE_STORAGE_KEY,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";

interface I18nContextValue {
  locale: Locale;
  dict: Dictionary;
  isSwitching: boolean;
  setLocale: (next: Locale) => void;
  f: (template: string, params?: Record<string, string | number>) => string;
  formatRwf: (value: number, withSuffix?: boolean) => string;
  formatRwfShort: (value: number) => string;
  formatDate: (value: string | Date, options?: Intl.DateTimeFormatOptions) => string;
  formatDateTime: (value: string | Date) => string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  formatRelative: (value: string | Date) => string;
}

const defaultDict = getDictionary(DEFAULT_LOCALE);

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  dict: defaultDict,
  isSwitching: false,
  setLocale: () => {},
  f: interpolate,
  formatRwf: (v, w) => formatCurrencyRwf(v, DEFAULT_LOCALE, w),
  formatRwfShort: (v) => formatCurrencyRwfShort(v, DEFAULT_LOCALE),
  formatDate: (v, o) => formatLocalizedDate(v, DEFAULT_LOCALE, o),
  formatDateTime: (v) => formatLocalizedDateTime(v, DEFAULT_LOCALE),
  formatNumber: (v, o) => formatLocalizedNumber(v, DEFAULT_LOCALE, o),
  formatRelative: (v) => formatRelativeTime(v, DEFAULT_LOCALE),
});

function persistLocale(locale: Locale) {
  if (typeof document !== "undefined") {
    document.cookie = `${LOCALE_COOKIE_NAME}=${encodeURIComponent(locale)}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = LOCALE_DEFINITIONS[locale].htmlLang;
  }
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage quota / privacy mode restrictions
  }
}

export function I18nProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setLocaleState(initialLocale);
    if (typeof document !== "undefined") {
      document.documentElement.lang = LOCALE_DEFINITIONS[initialLocale].htmlLang;
    }
  }, [initialLocale]);

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      setLocaleState(next);
      persistLocale(next);
      startTransition(() => {
        router.refresh();
      });
    },
    [locale, router],
  );

  const dict = useMemo(() => getDictionary(locale), [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dict,
      isSwitching: isPending,
      setLocale,
      f: interpolate,
      formatRwf: (v, w = true) => formatCurrencyRwf(v, locale, w),
      formatRwfShort: (v) => formatCurrencyRwfShort(v, locale),
      formatDate: (v, o) => formatLocalizedDate(v, locale, o),
      formatDateTime: (v) => formatLocalizedDateTime(v, locale),
      formatNumber: (v, o) => formatLocalizedNumber(v, locale, o),
      formatRelative: (v) => formatRelativeTime(v, locale),
    }),
    [locale, dict, isPending, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
