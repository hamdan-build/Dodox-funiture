"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  LayoutGrid,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ProductCard } from "@/components/catalog/product-card";
import { buttonStyles } from "@/components/ui/button";
import { FiltersPanel } from "@/components/catalog/filters-panel";
import { Drawer } from "@/components/ui/drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { useI18n } from "@/components/providers/i18n-provider";
import {
  activeFilterCount,
  defaultFilters,
  filterProducts,
  type CatalogFilters,
  type SortKey,
} from "@/lib/catalog";
import { translateAvailability, translateRoomShortName } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/types";

const PAGE_SIZE = 9;

export function CatalogView({
  initialFilters,
  initialProducts,
  categories,
  collections,
}: {
  initialFilters: CatalogFilters;
  initialProducts: Product[];
  categories: Category[];
  collections: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const { dict, f } = useI18n();
  const [filters, setFilters] = useState<CatalogFilters>(initialFilters);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [columns, setColumns] = useState<3 | 4>(4);
  const isFirstRender = useRef(true);

  const localizedSortOptions: { value: SortKey; label: string }[] = [
    { value: "featured", label: dict.catalog.sortFeatured },
    { value: "newest", label: dict.catalog.sortNewest },
    { value: "price-asc", label: dict.catalog.sortPriceAsc },
    { value: "price-desc", label: dict.catalog.sortPriceDesc },
    { value: "name-asc", label: dict.catalog.sortNameAsc },
  ];

  const results = useMemo(
    () => filterProducts(initialProducts, filters),
    [initialProducts, filters],
  );
  const activeCount = activeFilterCount(filters);
  const initialFiltersKey = JSON.stringify(initialFilters);

  useEffect(() => {
    setFilters((current) =>
      JSON.stringify(current) === initialFiltersKey
        ? current
        : (JSON.parse(initialFiltersKey) as CatalogFilters),
    );
    setVisible(PAGE_SIZE);
  }, [initialFiltersKey]);

  const updateFilters = useCallback((next: Partial<CatalogFilters>) => {
    setFilters((current) => ({ ...current, ...next }));
    setVisible(PAGE_SIZE);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({ ...defaultFilters, sort: filters.sort });
    setVisible(PAGE_SIZE);
  }, [filters.sort]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (filters.category !== "all") params.set("category", filters.category);
    if (filters.collection !== "all")
      params.set("collection", filters.collection);
    if (filters.materials.length)
      params.set("material", filters.materials.join(","));
    if (filters.colors.length) params.set("color", filters.colors.join(","));
    if (filters.minPrice) params.set("min", String(filters.minPrice));
    if (filters.maxPrice) params.set("max", String(filters.maxPrice));
    if (filters.availability.length)
      params.set("availability", filters.availability.join(","));
    if (filters.seating.length)
      params.set("seating", filters.seating.join(","));
    if (filters.query) params.set("q", filters.query);
    if (filters.sort !== "featured") params.set("sort", filters.sort);
    const query = params.toString();
    router.replace(query ? `/shop?${query}` : "/shop", { scroll: false });
  }, [filters, router]);

  const shown = results.slice(0, visible);
  const remaining = Math.max(0, results.length - shown.length);
  const activeCategory = categories.find(
    (category) => category.slug === filters.category,
  );
  const activeCollection = collections.find(
    (col) => col.slug === filters.collection,
  );

  const activeChips: { label: string; onRemove: () => void }[] = [
    ...(filters.category !== "all"
      ? [
          {
            label: activeCategory
              ? translateRoomShortName(
                  dict,
                  activeCategory.slug,
                  activeCategory.name,
                )
              : filters.category,
            onRemove: () => updateFilters({ category: "all" }),
          },
        ]
      : []),
    ...(filters.collection !== "all"
      ? [
          {
            label: activeCollection?.name ?? filters.collection,
            onRemove: () => updateFilters({ collection: "all" }),
          },
        ]
      : []),
    ...filters.materials.map((material) => ({
      label: material,
      onRemove: () =>
        updateFilters({
          materials: filters.materials.filter((entry) => entry !== material),
        }),
    })),
    ...filters.colors.map((color) => ({
      label: color,
      onRemove: () =>
        updateFilters({
          colors: filters.colors.filter((entry) => entry !== color),
        }),
    })),
    ...filters.availability.map((availability) => ({
      label: translateAvailability(dict, availability),
      onRemove: () =>
        updateFilters({
          availability: filters.availability.filter(
            (entry) => entry !== availability,
          ),
        }),
    })),
    ...(filters.query
      ? [
          {
            label: `“${filters.query}”`,
            onRemove: () => updateFilters({ query: "" }),
          },
        ]
      : []),
    ...(filters.minPrice || filters.maxPrice
      ? [
          {
            label: dict.catalog.filterCustomPrice,
            onRemove: () => updateFilters({ minPrice: 0, maxPrice: 0 }),
          },
        ]
      : []),
    ...filters.seating.map((seats) => ({
      label: f(dict.catalog.filterSeatsPlus, { seats }),
      onRemove: () =>
        updateFilters({
          seating: filters.seating.filter((entry) => entry !== seats),
        }),
    })),
  ];

  return (
    <div className="container-shell pb-16 pt-6 sm:pb-20">
      <div className="grid gap-8 lg:grid-cols-[250px_1fr] xl:grid-cols-[270px_1fr] xl:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-[100px] max-h-[calc(100vh-120px)] overflow-y-auto border border-border-default bg-bg-card p-5 pr-4">
            <FiltersPanel
              filters={filters}
              products={initialProducts}
              categories={categories}
              collections={collections}
              onChange={updateFilters}
              onClear={clearFilters}
              resultCount={results.length}
            />
          </div>
        </aside>

        <div>
          <div className="mb-4 flex items-center gap-2 border border-border-input bg-bg-input px-3 transition-colors focus-within:border-border-focus">
            <Search
              size={14}
              strokeWidth={1.4}
              className="shrink-0 text-accent"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.query}
              onChange={(event) => updateFilters({ query: event.target.value })}
              placeholder={dict.catalog.searchPlaceholder}
              aria-label={dict.catalog.searchAria}
              className="h-11 w-full bg-transparent text-[12px] text-fg-primary placeholder:text-fg-muted/70 focus:outline-none"
            />
            {filters.query ? (
              <button
                type="button"
                onClick={() => updateFilters({ query: "" })}
                className="shrink-0 text-fg-muted transition-colors hover:text-fg-primary"
                aria-label={dict.catalog.clearSearchAria}
              >
                <X size={13} strokeWidth={1.5} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] text-fg-secondary">
                {f(dict.catalog.showingCount, {
                  shown: shown.length,
                  total: results.length,
                })}
              </p>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.catalog.studioDirectNote}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="flex h-10 items-center gap-2 border border-border-default bg-bg-card px-3 text-[11px] uppercase tracking-[0.12em] text-fg-primary transition-colors hover:bg-bg-hover lg:hidden"
              >
                <SlidersHorizontal size={13} strokeWidth={1.5} aria-hidden="true" />
                {dict.common.filters}
                {activeCount > 0 ? (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-fg-on-accent">
                    {activeCount}
                  </span>
                ) : null}
              </button>

              <div className="relative flex h-10 items-center gap-2 border border-border-default bg-bg-card px-3">
                <span className="hidden text-[11px] uppercase tracking-[0.12em] text-fg-muted sm:inline">
                  {dict.catalog.sortByLabel}
                </span>
                <select
                  aria-label={dict.catalog.sortAria}
                  value={filters.sort}
                  onChange={(event) =>
                    updateFilters({ sort: event.target.value as SortKey })
                  }
                  className="h-full appearance-none bg-transparent pr-5 text-[11px] uppercase tracking-[0.1em] text-fg-primary focus:outline-none"
                >
                  {localizedSortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ArrowDown
                  size={11}
                  strokeWidth={1.5}
                  className="pointer-events-none absolute right-2.5 text-fg-muted"
                  aria-hidden="true"
                />
              </div>

              <div className="hidden items-center border border-border-default bg-bg-card sm:flex">
                <button
                  type="button"
                  onClick={() => setColumns(4)}
                  className={cn(
                    "flex h-10 w-9 items-center justify-center transition-colors",
                    columns === 4
                      ? "bg-accent text-fg-on-accent"
                      : "text-fg-secondary hover:bg-bg-hover",
                  )}
                  aria-label={dict.catalog.fourColAria}
                  aria-pressed={columns === 4}
                >
                  <LayoutGrid size={13} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setColumns(3)}
                  className={cn(
                    "flex h-10 w-9 items-center justify-center border-l border-border-default transition-colors",
                    columns === 3
                      ? "bg-accent text-fg-on-accent"
                      : "text-fg-secondary hover:bg-bg-hover",
                  )}
                  aria-label={dict.catalog.threeColAria}
                  aria-pressed={columns === 3}
                >
                  <LayoutGrid size={11} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {activeChips.length > 0 ? (
            <div className="mb-5 flex flex-wrap items-center gap-2 border-y border-border-default py-3">
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 border border-border-default bg-bg-raised px-2.5 py-1.5 text-[11px] text-fg-secondary transition-colors hover:bg-bg-hover hover:text-fg-primary"
                >
                  {chip.label}
                  <X
                    size={10}
                    strokeWidth={1.6}
                    className="text-fg-muted"
                    aria-hidden="true"
                  />
                </button>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="ml-1 text-[11px] uppercase tracking-[0.12em] text-fg-muted underline decoration-border-default underline-offset-4 hover:text-accent"
              >
                {dict.common.clearAll}
              </button>
            </div>
          ) : null}

          {shown.length === 0 ? (
            <EmptyState
              icon={<Search size={20} strokeWidth={1.3} aria-hidden="true" />}
              title={dict.catalog.emptyTitle}
              description={dict.catalog.emptyDesc}
              action={dict.catalog.resetFilters}
              actionHref="/shop"
              secondary={
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[11px] uppercase tracking-[0.14em] text-accent underline decoration-border-default underline-offset-4"
                >
                  {dict.catalog.clearInPlace}
                </button>
              }
            />
          ) : (
            <>
              <div
                className={cn(
                  "grid gap-3 sm:gap-4",
                  columns === 4
                    ? "grid-cols-2 xl:grid-cols-4"
                    : "grid-cols-2 xl:grid-cols-3",
                )}
              >
                {shown.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={index < 2}
                    compact
                  />
                ))}
              </div>

              <div className="mt-8 grid gap-5 border border-border-default bg-bg-raised/60 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-8">
                <div>
                  <p className="eyebrow">{dict.catalog.atelierBannerEyebrow}</p>
                  <h2 className="mt-2 font-display text-[26px] leading-tight text-fg-primary sm:text-[32px]">
                    {dict.catalog.atelierBannerTitle}
                  </h2>
                  <p className="mt-2 max-w-xl text-[11.5px] leading-relaxed text-fg-muted">
                    {dict.catalog.atelierBannerDesc}
                  </p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                  <Link
                    href="/custom-atelier"
                    className={buttonStyles({ size: "md" })}
                  >
                    {dict.catalog.requestAtelierQuote}
                  </Link>
                  <Link
                    href="/contact"
                    className={buttonStyles({ variant: "light", size: "md" })}
                  >
                    {dict.catalog.visitFlagship}
                  </Link>
                </div>
              </div>

              {remaining > 0 ? (
                <div className="mt-8 flex flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisible((count) => count + PAGE_SIZE)}
                    className={buttonStyles({ size: "md" })}
                  >
                    {f(dict.catalog.loadMore, { remaining })}
                    <ArrowDown size={12} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                  <p className="text-[11px] text-fg-muted">
                    {f(dict.catalog.showingShort, {
                      shown: shown.length,
                      total: results.length,
                    })}
                  </p>
                </div>
              ) : (
                <p className="mt-8 text-center text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  {dict.catalog.endOfCollection}
                </p>
              )}
            </>
          )}
        </div>
      </div>

      <Drawer
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title={dict.catalog.filterDrawerTitle}
        side="bottom"
        footer={
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={clearFilters}
              className={buttonStyles({ variant: "light", className: "flex-1" })}
            >
              {dict.common.clearAll}
            </button>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className={buttonStyles({ className: "flex-1" })}
            >
              {f(dict.catalog.filterShowPieces, { count: results.length })}
            </button>
          </div>
        }
      >
        <div className="px-5 py-5">
          <FiltersPanel
            filters={filters}
            products={initialProducts}
            categories={categories}
            collections={collections}
            onChange={updateFilters}
            onClear={clearFilters}
            resultCount={results.length}
          />
        </div>
      </Drawer>
    </div>
  );
}
