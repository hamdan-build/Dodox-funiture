"use client";

import { useMemo } from "react";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import type { CatalogFilters } from "@/lib/catalog";
import { translateRoomShortName } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Availability, Category, Product } from "@/types";

interface CollectionFacet {
  slug: string;
  name: string;
}

interface FiltersPanelProps {
  filters: CatalogFilters;
  products: Product[];
  categories: Category[];
  collections: CollectionFacet[];
  onChange: (next: Partial<CatalogFilters>) => void;
  onClear: () => void;
  resultCount: number;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-3 text-[12px] font-medium text-fg-secondary">
      {children}
    </h3>
  );
}

function CheckRow({
  checked,
  label,
  count,
  onChange,
}: {
  checked: boolean;
  label: string;
  count?: number;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-2 py-1.5 text-[12px] text-fg-secondary transition-colors hover:text-fg-primary">
      <span className="flex items-center gap-2.5">
        <span
          className={cn(
            "flex h-4 w-4 items-center justify-center border transition-colors",
            checked
              ? "border-accent bg-accent text-fg-on-accent"
              : "border-border-input bg-bg-input",
          )}
          aria-hidden="true"
        >
          {checked ? <Check size={10} strokeWidth={2.6} /> : null}
        </span>
        {label}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      {typeof count === "number" ? (
        <span className="text-[12px] tabular-nums text-fg-muted">{count}</span>
      ) : null}
    </label>
  );
}

export function FiltersPanel({
  filters,
  products,
  categories,
  collections,
  onChange,
  onClear,
  resultCount,
}: FiltersPanelProps) {
  const { dict, f, formatRwf } = useI18n();

  const toggleList = (
    value: string,
    list: string[],
    key: "materials" | "colors" | "availability",
  ) => {
    const next = list.includes(value)
      ? list.filter((entry) => entry !== value)
      : [...list, value];
    onChange({ [key]: next } as Partial<CatalogFilters>);
  };

  const priceBounds = useMemo(() => {
    if (products.length === 0) return { min: 150000, max: 5000000 };
    const prices = products.map((p) => p.price);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
    };
  }, [products]);
  // The range input must use a step-aligned ceiling: a controlled `value`
  // that Chrome clamps to the nearest step fires React's onChange on mount
  // and silently applies a price filter (shows a phantom "Custom price" chip).
  const priceStep = 50000;
  const priceCeiling = Math.ceil(priceBounds.max / priceStep) * priceStep;

  const materialFacets = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      for (const m of p.materials) set.add(m);
    }
    return Array.from(set).sort().slice(0, 12);
  }, [products]);

  const colorFacets = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      for (const c of p.colors) {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      }
    }
    return Array.from(map.entries())
      .map(([name, hex]) => ({ name, hex }))
      .slice(0, 10);
  }, [products]);

  const availabilityFacets: { value: Availability; label: string }[] = [
    { value: "in-stock", label: dict.catalog.availInStockFacet },
    { value: "made-to-order", label: dict.catalog.availMadeToOrderFacet },
    { value: "pre-order", label: dict.catalog.availPreOrderFacet },
    { value: "out-of-stock", label: dict.catalog.availOutOfStockFacet },
  ];

  const seatingCounts = [2, 3, 6].map((seats) => ({
    seats,
    count: products.filter((product) => product.seating === seats).length,
  }));

  return (
    <div>
      <div className="flex items-center justify-between border-b border-border-default pb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            size={14}
            strokeWidth={1.4}
            className="text-accent"
            aria-hidden="true"
          />
          <h2 className="font-display text-xl text-fg-primary">
            {dict.catalog.refineBy}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="text-[12px] text-fg-muted underline decoration-border-default underline-offset-4 transition-colors hover:text-accent"
        >
          {dict.common.clearAll}
        </button>
      </div>

      <div className="border-b border-border-default/80 py-4">
        <SectionTitle>{dict.catalog.filterCategory}</SectionTitle>
        <div>
          {categories.map((category) => {
            const count = products.filter(
              (product) => product.category === category.slug,
            ).length;
            return (
              <CheckRow
                key={category.slug}
                checked={filters.category === category.slug}
                label={translateRoomShortName(
                  dict,
                  category.slug,
                  category.name,
                )}
                count={count}
                onChange={() =>
                  onChange({
                    category:
                      filters.category === category.slug ? "all" : category.slug,
                  })
                }
              />
            );
          })}
        </div>
      </div>

      {collections.length > 0 ? (
        <div className="border-b border-border-default/80 py-4">
          <SectionTitle>{dict.catalog.filterCollection}</SectionTitle>
          <div>
            {collections.map((col) => {
              const count = products.filter(
                (p) =>
                  p.collectionSlug === col.slug || p.collection === col.name,
              ).length;
              if (count === 0) return null;
              return (
                <CheckRow
                  key={col.slug}
                  checked={filters.collection === col.slug}
                  label={col.name}
                  count={count}
                  onChange={() =>
                    onChange({
                      collection:
                        filters.collection === col.slug ? "all" : col.slug,
                    })
                  }
                />
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="border-b border-border-default/80 py-4">
        <div className="mb-3 flex items-baseline justify-between">
          <SectionTitle>{dict.catalog.filterPriceRange}</SectionTitle>
        </div>
        <input
          type="range"
          min={0}
          max={priceCeiling}
          step={priceStep}
          value={filters.maxPrice || priceCeiling}
          onChange={(event) => onChange({ maxPrice: Number(event.target.value) })}
          className="w-full accent-[var(--accent-primary)]"
          aria-label={dict.catalog.filterMaxPriceAria}
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="block">
            <span className="text-[12px] text-fg-muted">
              {dict.catalog.filterMin}
            </span>
            <input
              type="number"
              min={0}
              step={50000}
              value={filters.minPrice || ""}
              placeholder={formatRwf(priceBounds.min, false)}
              onChange={(event) =>
                onChange({ minPrice: Number(event.target.value) || 0 })
              }
              className="mt-1 w-full border border-border-input bg-bg-input px-2.5 py-2 text-[12px] text-fg-primary focus:border-border-focus focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[12px] text-fg-muted">
              {dict.catalog.filterMax}
            </span>
            <input
              type="number"
              min={0}
              step={50000}
              value={filters.maxPrice || ""}
              placeholder={formatRwf(priceBounds.max, false)}
              onChange={(event) =>
                onChange({ maxPrice: Number(event.target.value) || 0 })
              }
              className="mt-1 w-full border border-border-input bg-bg-input px-2.5 py-2 text-[12px] text-fg-primary focus:border-border-focus focus:outline-none"
            />
          </label>
        </div>
        <p className="mt-2 text-[12px] tabular-nums text-fg-muted">
          {formatRwf(filters.minPrice)} –{" "}
          {formatRwf(filters.maxPrice || priceBounds.max)}
        </p>
      </div>

      <div className="border-b border-border-default/80 py-4">
        <SectionTitle>{dict.catalog.filterMaterials}</SectionTitle>
        <div className="flex flex-wrap gap-1.5">
          {materialFacets.map((material) => {
            const active = filters.materials.includes(material);
            return (
              <button
                key={material}
                type="button"
                onClick={() =>
                  toggleList(material, filters.materials, "materials")
                }
                className={cn(
                  "border px-2.5 py-1.5 text-[12px] transition-colors",
                  active
                    ? "border-border-strong bg-peach text-peach-ink"
                    : "border-border-default bg-bg-input text-fg-secondary hover:border-border-strong hover:bg-bg-hover",
                )}
                aria-pressed={active}
              >
                {material}
                {active ? (
                  <X size={9} className="ml-1.5 inline" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {colorFacets.length > 0 ? (
        <div className="border-b border-border-default/80 py-4">
          <SectionTitle>{dict.catalog.filterColors}</SectionTitle>
          <div className="flex flex-wrap gap-1.5">
            {colorFacets.map((color) => {
              const active = filters.colors.includes(color.name);
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => toggleList(color.name, filters.colors, "colors")}
                  className={cn(
                    "inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-[12px] transition-colors",
                    active
                      ? "border-accent bg-bg-selected text-fg-primary"
                      : "border-border-default bg-bg-input text-fg-secondary hover:border-border-strong hover:bg-bg-hover",
                  )}
                  aria-pressed={active}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-border-strong"
                    style={{ backgroundColor: color.hex }}
                    aria-hidden="true"
                  />
                  {color.name}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="border-b border-border-default/80 py-4">
        <SectionTitle>{dict.catalog.filterAvailability}</SectionTitle>
        <div>
          {availabilityFacets.map((option) => {
            const count = products.filter(
              (product) => product.availability === option.value,
            ).length;
            if (option.value === "out-of-stock" && count === 0) return null;
            return (
              <CheckRow
                key={option.value}
                checked={filters.availability.includes(option.value)}
                label={option.label}
                count={count}
                onChange={() =>
                  toggleList(
                    option.value,
                    filters.availability,
                    "availability",
                  )
                }
              />
            );
          })}
        </div>
      </div>

      <div className="py-4">
        <SectionTitle>{dict.catalog.filterSeating}</SectionTitle>
        <div className="flex flex-wrap gap-1.5">
          {seatingCounts.map(({ seats, count }) => {
            const active = filters.seating.includes(seats);
            return (
              <button
                key={seats}
                type="button"
                onClick={() => {
                  const next = active
                    ? filters.seating.filter((value) => value !== seats)
                    : [...filters.seating, seats];
                  onChange({ seating: next });
                }}
                disabled={count === 0}
                className={cn(
                  "min-w-11 border px-3 py-1.5 text-[12px] transition-colors disabled:opacity-40",
                  active
                    ? "border-accent bg-accent text-fg-on-accent"
                    : "border-border-default bg-bg-input text-fg-secondary hover:border-border-strong hover:bg-bg-hover",
                )}
                aria-pressed={active}
              >
                {seats}+
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border-default pt-4 text-[12px] text-fg-muted">
        {f(
          resultCount === 1
            ? dict.catalog.filterMatchSingular
            : dict.catalog.filterMatchPlural,
          { count: resultCount },
        )}
      </div>
    </div>
  );
}
