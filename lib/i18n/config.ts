export const SUPPORTED_LOCALES = ["en", "fr", "sw"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE_NAME = "dodox_locale";
export const LOCALE_STORAGE_KEY = "dodox-locale";

export interface LocaleDefinition {
  code: Locale;
  /** Native language name (never rely on flags alone) */
  nativeName: string;
  /** Short uppercase ISO code for compact controls */
  shortCode: string;
  /** BCP-47 HTML lang tag */
  htmlLang: string;
  /** Intl formatting locale */
  intlLocale: string;
  /** OpenGraph locale code */
  ogLocale: string;
}

export const LOCALE_DEFINITIONS: Record<Locale, LocaleDefinition> = {
  en: {
    code: "en",
    nativeName: "English",
    shortCode: "EN",
    htmlLang: "en",
    intlLocale: "en-US",
    ogLocale: "en_RW",
  },
  fr: {
    code: "fr",
    nativeName: "Français",
    shortCode: "FR",
    htmlLang: "fr",
    intlLocale: "fr-FR",
    ogLocale: "fr_RW",
  },
  sw: {
    code: "sw",
    nativeName: "Kiswahili",
    shortCode: "SW",
    htmlLang: "sw",
    intlLocale: "sw-KE",
    ogLocale: "sw_RW",
  },
};

export function isValidLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" &&
    (SUPPORTED_LOCALES as readonly string[]).includes(value)
  );
}

/**
 * Negotiate best supported locale from an HTTP Accept-Language header
 * without breaking URLs or requiring route redirects.
 */
export function negotiateAcceptLanguage(
  acceptLanguage: string | null | undefined,
): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE;
  const parts = acceptLanguage
    .split(",")
    .map((entry) => {
      const [rawTag, rawQ] = entry.trim().split(";q=");
      const q = rawQ ? Number.parseFloat(rawQ) : 1;
      return {
        tag: (rawTag || "").trim().toLowerCase(),
        q: Number.isFinite(q) ? q : 0,
      };
    })
    .sort((a, b) => b.q - a.q);

  for (const part of parts) {
    const primary = part.tag.split("-")[0];
    if (isValidLocale(primary)) {
      return primary;
    }
  }

  return DEFAULT_LOCALE;
}
