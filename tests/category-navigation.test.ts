import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  canonicalCategorySlugs,
  categories,
  categoryHref,
  categoryMap,
  getCategoryNavItems,
  isCanonicalCategorySlug,
} from "@/data/categories";
import { products } from "@/data/products";
import {
  filterProducts,
  parseCatalogSearchParams,
} from "@/lib/catalog";
import {
  translateCategoryFooterLabel,
  translateCategoryNavLabel,
  translateRoomShortName,
} from "@/lib/i18n";
import { enDictionary, type Dictionary } from "@/lib/i18n/dictionaries/en";
import { frDictionary } from "@/lib/i18n/dictionaries/fr";
import { swDictionary } from "@/lib/i18n/dictionaries/sw";

const ROOT = path.resolve(__dirname, "..");

function read(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

describe("Phase 3 — Canonical Category Navigation", () => {
  it("builds every navigation link from the authoritative category data", () => {
    const navItems = getCategoryNavItems((slug) =>
      translateCategoryNavLabel(enDictionary, slug),
    );

    expect(navItems.map((item) => item.slug)).toEqual(
      categories.map((category) => category.slug),
    );
    for (const item of navItems) {
      expect(isCanonicalCategorySlug(item.slug)).toBe(true);
      expect(item.href).toBe(categoryHref(item.slug));
      expect(item.href).toBe(`/shop?category=${item.slug}`);
      expect(item.label).toBeTruthy();
    }

    // The five canonical slugs — no legacy "dining"/"office" anywhere.
    expect(canonicalCategorySlugs).toEqual([
      "living-room",
      "bedroom",
      "dining-room",
      "home-office",
      "outdoor",
    ]);
    expect(isCanonicalCategorySlug("dining")).toBe(false);
    expect(isCanonicalCategorySlug("office")).toBe(false);
    expect(isCanonicalCategorySlug("dining-room")).toBe(true);
    expect(isCanonicalCategorySlug("home-office")).toBe(true);
  });

  it("keeps header, mobile drawer and footer free of independent hardcoded slug lists", () => {
    for (const relPath of [
      "components/layout/site-header.tsx",
      "components/layout/mobile-nav.tsx",
      "components/layout/site-footer.tsx",
    ]) {
      const source = read(relPath);
      // No literal category hrefs may remain — they must be derived.
      expect(source).not.toMatch(/\/shop\?category=[a-z-]+/);
      expect(source).toContain("getCategoryNavItems");
    }
  });

  it("translates category labels through the localization system for all locales", () => {
    const locales: Dictionary[] = [enDictionary, frDictionary, swDictionary];

    for (const dict of locales) {
      for (const slug of canonicalCategorySlugs) {
        expect(translateCategoryNavLabel(dict, slug)).toBeTruthy();
        expect(translateCategoryFooterLabel(dict, slug)).toBeTruthy();
        expect(
          translateRoomShortName(dict, slug, "fallback"),
        ).not.toBe("fallback");
      }
      // Legacy incorrect slugs no longer resolve to room labels.
      expect(translateRoomShortName(dict, "dining", "fallback")).toBe(
        "fallback",
      );
      expect(translateRoomShortName(dict, "office", "fallback")).toBe(
        "fallback",
      );
      // Unknown slugs fall back gracefully.
      expect(translateCategoryNavLabel(dict, "unknown-room")).toBeNull();
      expect(translateCategoryFooterLabel(dict, "unknown-room")).toBeNull();
    }
  });

  it("classifies invalid category slugs for an explicit not-found state", () => {
    const source = read("app/shop/page.tsx");
    // The shop page renders a dedicated not-found panel for unknown slugs
    // instead of silently redirecting to the homepage.
    expect(source).toContain("invalidCategory");
    expect(source).toContain("categoryNotFoundTitle");
    expect(source).not.toMatch(/redirect\(/);
  });

  it("returns the intended products for canonical filters and none for legacy slugs", () => {
    const dining = filterProducts(products, {
      ...parseCatalogSearchParams({ category: "dining-room" }),
    });
    expect(dining.length).toBeGreaterThan(0);
    expect(
      dining.every((product) => product.category === "dining-room"),
    ).toBe(true);

    const office = filterProducts(products, {
      ...parseCatalogSearchParams({ category: "home-office" }),
    });
    expect(office.length).toBeGreaterThan(0);
    expect(
      office.every((product) => product.category === "home-office"),
    ).toBe(true);

    // Legacy/incorrect slugs match nothing rather than a wrong room.
    const legacyDining = filterProducts(products, {
      ...parseCatalogSearchParams({ category: "dining" }),
    });
    expect(legacyDining).toEqual([]);
    const legacyOffice = filterProducts(products, {
      ...parseCatalogSearchParams({ category: "office" }),
    });
    expect(legacyOffice).toEqual([]);

    // Every seeded product belongs to a canonical slug.
    for (const product of products) {
      expect(isCanonicalCategorySlug(product.category)).toBe(true);
    }
  });

  it("generates consistent category URLs for homepage cards and category map", () => {
    for (const category of categories) {
      expect(categoryMap[category.slug]).toBe(category);
      expect(categoryHref(category.slug)).toBe(`/shop?category=${category.slug}`);
    }
    // Curated homepage spaces link through the same canonical slugs.
    const curatedSlugs = Object.keys(categoryMap);
    expect(curatedSlugs).toEqual(canonicalCategorySlugs);
  });
});
