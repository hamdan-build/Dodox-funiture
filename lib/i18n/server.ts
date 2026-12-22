import { cookies, headers } from "next/headers";
import {
  DEFAULT_LOCALE,
  formatCurrencyRwf,
  formatLocalizedDate,
  getDictionary,
  interpolate,
  isValidLocale,
  LOCALE_COOKIE_NAME,
  negotiateAcceptLanguage,
  type Dictionary,
  type Locale,
} from "./index";

export async function getRequestLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    const cookieLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
    if (isValidLocale(cookieLocale)) {
      return cookieLocale;
    }

    const headerStore = await headers();
    const acceptLang = headerStore.get("accept-language");
    if (acceptLang) {
      return negotiateAcceptLanguage(acceptLang);
    }
  } catch {
    // Non-request / static context fallback
  }
  return DEFAULT_LOCALE;
}

export async function getServerI18n(): Promise<{
  locale: Locale;
  dict: Dictionary;
  f: (template: string, params?: Record<string, string | number>) => string;
  formatRwf: (amount: number) => string;
  formatDate: (
    dateStr: string | Date,
    options?: Intl.DateTimeFormatOptions,
  ) => string;
}> {
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  return {
    locale,
    dict,
    f: interpolate,
    formatRwf: (amount: number) => formatCurrencyRwf(amount, locale),
    formatDate: (
      dateStr: string | Date,
      options?: Intl.DateTimeFormatOptions,
    ) => formatLocalizedDate(dateStr, locale, options),
  };
}
