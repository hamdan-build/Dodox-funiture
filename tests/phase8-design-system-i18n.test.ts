import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOCALE,
  formatCurrencyRwf,
  formatCurrencyRwfShort,
  formatLocalizedDate,
  formatLocalizedDateTime,
  formatLocalizedNumber,
  getDictionary,
  interpolate,
  isValidLocale,
  negotiateAcceptLanguage,
  SUPPORTED_LOCALES,
  translateAvailability,
  translateRole,
  translateRoomShortName,
  translateStatus,
} from "@/lib/i18n";
import { enDictionary } from "@/lib/i18n/dictionaries/en";
import { frDictionary } from "@/lib/i18n/dictionaries/fr";
import { swDictionary } from "@/lib/i18n/dictionaries/sw";
import {
  DEFAULT_THEME,
  isValidThemePreference,
  SUPPORTED_THEMES,
  THEME_COOKIE_NAME,
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
} from "@/lib/theme/config";
import {
  createAtelierSchema,
  createCheckoutSchema,
  createContactSchema,
  createTrackOrderSchema,
} from "@/lib/validation";

function flattenDictionary(
  obj: unknown,
  prefix = "",
): Record<string, string> {
  const out: Record<string, string> = {};
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => {
      out[`${prefix}[${idx}]`] = String(item);
    });
  } else if (obj && typeof obj === "object") {
    for (const [key, value] of Object.entries(obj)) {
      Object.assign(
        out,
        flattenDictionary(value, prefix ? `${prefix}.${key}` : key),
      );
    }
  } else if (typeof obj === "string") {
    out[prefix] = obj;
  }
  return out;
}

describe("Phase 8 — Design System Theme Config, Multilingual i18n & Localized Validation", () => {
  it("validates theme preferences and embeds zero-flicker storage/cookie/media sync in THEME_INIT_SCRIPT", () => {
    expect(DEFAULT_THEME).toBe("system");
    expect(SUPPORTED_THEMES).toEqual(["light", "dark", "system"]);
    expect(isValidThemePreference("light")).toBe(true);
    expect(isValidThemePreference("dark")).toBe(true);
    expect(isValidThemePreference("system")).toBe(true);
    expect(isValidThemePreference("sepia")).toBe(false);
    expect(isValidThemePreference(null)).toBe(false);

    expect(THEME_INIT_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_INIT_SCRIPT).toContain(THEME_COOKIE_NAME);
    expect(THEME_INIT_SCRIPT).toContain("prefers-color-scheme: dark");
    expect(THEME_INIT_SCRIPT).toContain('classList.toggle("dark"');
    expect(THEME_INIT_SCRIPT).toContain("colorScheme");
  });

  it("negotiates Accept-Language headers with quality weights and regional subtags across en, fr, and sw", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(SUPPORTED_LOCALES).toEqual(["en", "fr", "sw"]);

    expect(isValidLocale("en")).toBe(true);
    expect(isValidLocale("fr")).toBe(true);
    expect(isValidLocale("sw")).toBe(true);
    expect(isValidLocale("rw")).toBe(false);
    expect(isValidLocale(undefined)).toBe(false);

    expect(negotiateAcceptLanguage("fr-RW,fr;q=0.9,en;q=0.8")).toBe("fr");
    expect(negotiateAcceptLanguage("sw-TZ;q=0.9,en-US;q=0.8")).toBe("sw");
    expect(
      negotiateAcceptLanguage("de-DE,sw-KE;q=0.7,fr-FR;q=0.85,en;q=0.5"),
    ).toBe("fr");
    expect(negotiateAcceptLanguage("ja-JP,zh-CN;q=0.9")).toBe("en");
    expect(negotiateAcceptLanguage(null)).toBe("en");
  });

  it("enforces 100% leaf key parity, non-empty translations, and {placeholder} parity across en, fr, and sw", () => {
    const enFlat = flattenDictionary(enDictionary);
    const frFlat = flattenDictionary(frDictionary);
    const swFlat = flattenDictionary(swDictionary);

    const enKeys = Object.keys(enFlat).sort();
    const frKeys = Object.keys(frFlat).sort();
    const swKeys = Object.keys(swFlat).sort();

    expect(enKeys.length).toBeGreaterThan(1500);
    expect(frKeys).toEqual(enKeys);
    expect(swKeys).toEqual(enKeys);

    const extractPlaceholders = (text: string) =>
      [...text.matchAll(/\{(\w+)\}/g)]
        .map((m) => m[1])
        .sort()
        .join(",");

    for (const key of enKeys) {
      expect(enFlat[key].trim().length, `empty en key ${key}`).toBeGreaterThan(0);
      expect(frFlat[key].trim().length, `empty fr key ${key}`).toBeGreaterThan(0);
      expect(swFlat[key].trim().length, `empty sw key ${key}`).toBeGreaterThan(0);

      const varsEn = extractPlaceholders(enFlat[key]);
      expect(extractPlaceholders(frFlat[key]), `fr placeholder mismatch at ${key}`).toBe(varsEn);
      expect(extractPlaceholders(swFlat[key]), `sw placeholder mismatch at ${key}`).toBe(varsEn);
    }
  });

  it("formats RWF integer currency, dates, numbers, statuses, roles, rooms, and interpolations per locale", () => {
    expect(formatCurrencyRwf(1_450_000, "en")).toContain("RWF");
    expect(formatCurrencyRwf(1_450_000, "fr")).toContain("RWF");
    expect(formatCurrencyRwf(1_450_000, "sw")).toContain("RWF");
    expect(formatCurrencyRwfShort(2_500_000, "en")).toBe("2.5M RWF");
    expect(formatCurrencyRwfShort(2_500_000, "fr")).toBe("2,5M RWF");
    expect(formatCurrencyRwfShort(750_000, "en")).toBe("750K RWF");

    const sampleIso = "2026-11-24T10:30:00.000Z";
    expect(formatLocalizedDate(sampleIso, "en")).toContain("2026");
    expect(formatLocalizedDate(sampleIso, "fr")).toContain("2026");
    expect(formatLocalizedDate(sampleIso, "sw")).toContain("2026");
    expect(formatLocalizedDateTime(sampleIso, "fr")).toContain("2026");
    expect(formatLocalizedNumber(12500, "en")).toBe("12,500");

    expect(
      interpolate("Reference {ref} · {count} pieces", {
        ref: "DODOX-2026-000042",
        count: 3,
      }),
    ).toBe("Reference DODOX-2026-000042 · 3 pieces");

    const frDict = getDictionary("fr");
    const swDict = getDictionary("sw");
    expect(translateStatus(frDict, "in-production")).toBe("En fabrication");
    expect(translateStatus(swDict, "confirmed")).toBe("Imethibitishwa");
    expect(translateRole(frDict, "super_admin")).toBe("Super Administrateur");
    expect(translateRole(swDict, "store_manager")).toBe("Meneja wa Duka");
    expect(translateAvailability(frDict, "in-stock")).toBe(
      frDict.catalog.availInStock,
    );
    expect(translateRoomShortName(swDict, "living-room", "Living")).toBe(
      swDict.nav.living,
    );
  });

  it("produces localized Zod validation messages across en, fr, and sw while preserving canonical payload keys", () => {
    for (const locale of SUPPORTED_LOCALES) {
      const dict = getDictionary(locale);
      const checkout = createCheckoutSchema(dict.forms.validation);
      const invalid = checkout.safeParse({
        firstName: "",
        lastName: "",
        email: "not-an-email",
        phone: "12",
        city: "",
        district: "",
        address: "",
        landmark: "",
        deliveryMethod: "kigali-white-glove",
        notes: "",
        consent: false,
      });

      expect(invalid.success).toBe(false);
      if (!invalid.success) {
        const flat = invalid.error.flatten().fieldErrors;
        expect(flat.firstName?.[0]).toBe(dict.forms.validation.firstNameMin);
        expect(flat.email?.[0]).toBe(dict.forms.validation.emailInvalid);
        expect(flat.consent?.[0]).toBe(dict.forms.validation.checkoutConsent);
      }

      const valid = checkout.parse({
        firstName: "Aline",
        lastName: "Uwase",
        email: "aline@example.com",
        phone: "+250 788 123 456",
        city: "Kigali",
        district: "Nyarutarama",
        address: "KG 9 Ave, House 14",
        landmark: "Near golf course",
        deliveryMethod: "kigali-white-glove",
        notes: "Afternoon placement preferred.",
        consent: true,
      });
      expect(valid.deliveryMethod).toBe("kigali-white-glove");

      expect(
        createContactSchema(dict.forms.validation).safeParse({
          name: "",
          email: "bad",
          subject: "",
          message: "short",
        }).success,
      ).toBe(false);

      expect(
        createAtelierSchema(dict.forms.validation).safeParse({
          name: "",
          email: "bad",
          phone: "",
          furnitureType: "",
          dimensions: "",
          materials: "",
          finish: "",
          budget: "",
          description: "too short",
          contactPreference: "email",
          consent: false,
        }).success,
      ).toBe(false);

      expect(
        createTrackOrderSchema(dict.forms.validation).safeParse({
          reference: "x",
          contact: "",
        }).success,
      ).toBe(false);
    }
  });
});
