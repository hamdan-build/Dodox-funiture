import {
  DEFAULT_LOCALE,
  LOCALE_DEFINITIONS,
  type Locale,
} from "./config";

const DATE_INTL_LOCALES: Record<Locale, string> = {
  en: "en-GB",
  fr: "fr-FR",
  sw: "sw-KE",
};

export function formatLocalizedNumber(
  value: number,
  locale: Locale = DEFAULT_LOCALE,
  options?: Intl.NumberFormatOptions,
): string {
  const intlLocale = LOCALE_DEFINITIONS[locale]?.intlLocale ?? "en-US";
  return new Intl.NumberFormat(intlLocale, options).format(value);
}

/**
 * Format integer RWF amounts consistently without altering actual currency values.
 * Example: en -> "1,250,000 RWF", fr -> "1 250 000 RWF", sw -> "1,250,000 RWF"
 */
export function formatCurrencyRwf(
  value: number,
  locale: Locale = DEFAULT_LOCALE,
  withSuffix = true,
): string {
  const formatted = formatLocalizedNumber(Math.round(value), locale, {
    maximumFractionDigits: 0,
  });
  return withSuffix ? `${formatted} RWF` : formatted;
}

export function formatCurrencyRwfShort(
  value: number,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const intlLocale = LOCALE_DEFINITIONS[locale]?.intlLocale ?? "en-US";
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    const num = Number.isInteger(millions)
      ? String(millions)
      : new Intl.NumberFormat(intlLocale, {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        }).format(millions);
    return `${num}M RWF`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)}K RWF`;
  }
  return formatCurrencyRwf(value, locale);
}

export function formatLocalizedDate(
  value: string | Date,
  locale: Locale = DEFAULT_LOCALE,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value : "";
  }
  return new Intl.DateTimeFormat(DATE_INTL_LOCALES[locale] ?? "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...options,
  }).format(date);
}

export function formatLocalizedDateTime(
  value: string | Date,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value : "";
  }
  return new Intl.DateTimeFormat(DATE_INTL_LOCALES[locale] ?? "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatRelativeTime(
  value: string | Date,
  locale: Locale = DEFAULT_LOCALE,
  now: Date = new Date(),
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value : "";
  }

  const diffSeconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const absSeconds = Math.abs(diffSeconds);
  const rtf = new Intl.RelativeTimeFormat(DATE_INTL_LOCALES[locale] ?? "en", {
    numeric: "auto",
  });

  if (absSeconds < 60) return rtf.format(diffSeconds, "second");
  const diffMinutes = Math.round(diffSeconds / 60);
  if (Math.abs(diffMinutes) < 60) return rtf.format(diffMinutes, "minute");
  const diffHours = Math.round(diffMinutes / 60);
  if (Math.abs(diffHours) < 24) return rtf.format(diffHours, "hour");
  const diffDays = Math.round(diffHours / 24);
  if (Math.abs(diffDays) < 30) return rtf.format(diffDays, "day");
  const diffMonths = Math.round(diffDays / 30);
  if (Math.abs(diffMonths) < 12) return rtf.format(diffMonths, "month");
  return rtf.format(Math.round(diffDays / 365), "year");
}
