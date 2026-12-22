import {
  DEFAULT_LOCALE,
  isValidLocale,
  LOCALE_COOKIE_NAME,
  LOCALE_DEFINITIONS,
  LOCALE_STORAGE_KEY,
  negotiateAcceptLanguage,
  SUPPORTED_LOCALES,
  type Locale,
  type LocaleDefinition,
} from "./config";
import { enDictionary, type Dictionary } from "./dictionaries/en";
import { frDictionary } from "./dictionaries/fr";
import { swDictionary } from "./dictionaries/sw";
import {
  formatCurrencyRwf,
  formatCurrencyRwfShort,
  formatLocalizedDate,
  formatLocalizedDateTime,
  formatLocalizedNumber,
  formatRelativeTime,
} from "./format";
import type { Availability } from "@/types";

const DICTIONARIES: Record<Locale, Dictionary> = {
  en: enDictionary,
  fr: frDictionary,
  sw: swDictionary,
};

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return DICTIONARIES[locale] ?? enDictionary;
}

export function interpolate(
  template: string,
  params?: Record<string, string | number>,
): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in params ? String(params[key]) : `{${key}}`,
  );
}

export function translateStatus(dict: Dictionary, status: string): string {
  const normalized = status.trim().toLowerCase().replace(/-/g, "_");
  const table = dict.statuses as Record<string, string>;
  return table[normalized] ?? status.replace(/_/g, " ");
}

export function translateRole(dict: Dictionary, role: string): string {
  const normalized = role.trim().toLowerCase();
  const table = dict.roles as Record<string, string>;
  return table[normalized] ?? role.replace(/_/g, " ");
}

export function translateAvailability(
  dict: Dictionary,
  availability: Availability,
): string {
  switch (availability) {
    case "in-stock":
      return dict.catalog.availInStock;
    case "made-to-order":
      return dict.catalog.availMadeToOrder;
    case "pre-order":
      return dict.catalog.availPreOrder;
    case "out-of-stock":
      return dict.catalog.availOutOfStock;
    default:
      return availability;
  }
}

export function translateRoomShortName(
  dict: Dictionary,
  slug: string,
  fallback: string,
): string {
  switch (slug) {
    case "living-room":
      return dict.nav.living;
    case "bedroom":
      return dict.nav.bedroom;
    case "dining-room":
      return dict.nav.dining;
    case "home-office":
      return dict.nav.office;
    case "outdoor":
      return dict.nav.outdoor;
    default:
      return fallback;
  }
}

/** Short top-navigation label for a canonical category slug, if any. */
export function translateCategoryNavLabel(
  dict: Dictionary,
  slug: string,
): string | null {
  switch (slug) {
    case "living-room":
      return dict.nav.living;
    case "bedroom":
      return dict.nav.bedroom;
    case "dining-room":
      return dict.nav.dining;
    case "home-office":
      return dict.nav.office;
    case "outdoor":
      return dict.nav.outdoor;
    default:
      return null;
  }
}

/** Footer label for a canonical category slug, if any. */
export function translateCategoryFooterLabel(
  dict: Dictionary,
  slug: string,
): string | null {
  switch (slug) {
    case "living-room":
      return dict.nav.footerLinkLiving;
    case "bedroom":
      return dict.nav.footerLinkBedroom;
    case "dining-room":
      return dict.nav.footerLinkDining;
    case "home-office":
      return dict.nav.footerLinkOffice;
    case "outdoor":
      return dict.nav.footerLinkOutdoor;
    default:
      return null;
  }
}

export {
  DEFAULT_LOCALE,
  isValidLocale,
  LOCALE_COOKIE_NAME,
  LOCALE_DEFINITIONS,
  LOCALE_STORAGE_KEY,
  negotiateAcceptLanguage,
  SUPPORTED_LOCALES,
  formatCurrencyRwf,
  formatCurrencyRwfShort,
  formatLocalizedDate,
  formatLocalizedDateTime,
  formatLocalizedNumber,
  formatRelativeTime,
};
export type { Dictionary, Locale, LocaleDefinition };
