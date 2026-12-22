import type { Metadata } from "next";
import Link from "next/link";
import { CatalogView } from "@/components/catalog/catalog-view";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ServiceStrip } from "@/components/layout/service-strip";
import {
  parseCatalogSearchParams,
  type CatalogFilters,
} from "@/lib/catalog";
import { translateRoomShortName } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import {
  getPublishedCategoriesFromDb,
  getPublishedCollectionsFromDb,
  getPublishedProductsFromDb,
} from "@/lib/server/services/catalogue.service";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.catalog.shopTitle,
    description: dict.catalog.shopDescription,
    path: "/shop",
    keywords: [
      "furniture catalogue Kigali",
      "sofas Rwanda",
      "solid wood furniture",
      "custom furniture Kigali",
    ],
  });
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ dict }, params, products, categories, collections] =
    await Promise.all([
      getServerI18n(),
      searchParams,
      getPublishedProductsFromDb(),
      getPublishedCategoriesFromDb(),
      getPublishedCollectionsFromDb(),
    ]);

  const initialFilters = parseCatalogSearchParams(params);
  const activeCategory = categories.find(
    (category) => category.slug === initialFilters.category,
  );
  // Unknown / unpublished category slugs get an explicit not-found state
  // (never a silent redirect to the homepage).
  const invalidCategory =
    initialFilters.category !== "all" && !activeCategory;
  const filters: CatalogFilters = invalidCategory
    ? { ...initialFilters, category: "all" }
    : initialFilters;

  const categoryCounts = categories.map((category) => ({
    slug: category.slug,
    name: translateRoomShortName(dict, category.slug, category.shortName),
    count: products.filter((product) => product.category === category.slug)
      .length,
  }));

  return (
    <>
      <div className="border-b border-border-default bg-bg-canvas">
        <div className="container-shell pb-5 pt-5 sm:pb-6 sm:pt-6">
          <Breadcrumbs
            items={[
              { label: dict.catalog.shopBreadcrumbAll, href: "/shop" },
              ...(activeCategory
                ? [
                    {
                      label: translateRoomShortName(
                        dict,
                        activeCategory.slug,
                        activeCategory.shortName,
                      ),
                    },
                  ]
                : []),
            ]}
          />

          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">{dict.catalog.shopEyebrow}</p>
              <h1 className="mt-2 display-title">
                {activeCategory
                  ? translateRoomShortName(
                      dict,
                      activeCategory.slug,
                      activeCategory.name,
                    )
                  : dict.catalog.shopTitle}
              </h1>
              <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-fg-secondary sm:text-[14.5px]">
                {activeCategory
                  ? activeCategory.description
                  : dict.catalog.shopDescription}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="bg-bg-subtle px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-fg-secondary">
                {dict.catalog.shopPillHardwood}
              </span>
              <span className="bg-peach px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-peach-ink">
                {dict.catalog.shopPillWhiteGlove}
              </span>
            </div>
          </div>

          <div className="mt-6 flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
            <Link
              href="/shop"
              className={cn(
                "shrink-0 px-4 py-2.5 text-[10.5px] uppercase tracking-[0.12em] transition-colors",
                !activeCategory
                  ? "bg-btn-primary-bg text-btn-primary-fg"
                  : "bg-bg-subtle text-fg-secondary hover:bg-bg-hover hover:text-fg-primary",
              )}
              aria-current={!activeCategory ? "page" : undefined}
            >
              {dict.catalog.shopAllItems}
              <span className="ml-2 opacity-65">{products.length}</span>
            </Link>
            {categoryCounts.map((category) => (
              <Link
                key={category.slug}
                href={`/shop?category=${category.slug}`}
                className={cn(
                  "shrink-0 px-4 py-2.5 text-[10.5px] uppercase tracking-[0.12em] transition-colors",
                  activeCategory?.slug === category.slug
                    ? "bg-btn-primary-bg text-btn-primary-fg"
                    : "bg-bg-subtle text-fg-secondary hover:bg-bg-hover hover:text-fg-primary",
                )}
                aria-current={
                  activeCategory?.slug === category.slug ? "page" : undefined
                }
              >
                {category.name}
                <span className="ml-2 opacity-65">{category.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {invalidCategory ? (
        <div className="container-shell py-14 sm:py-20">
          <div className="mx-auto max-w-lg border border-border-default bg-bg-card p-8 text-center">
            <h2 className="font-display text-3xl text-fg-primary">
              {dict.catalog.categoryNotFoundTitle}
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-fg-secondary">
              {dict.catalog.categoryNotFoundDesc}
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-block bg-btn-primary-bg px-6 py-3 text-[11px] uppercase tracking-[0.14em] text-btn-primary-fg transition-colors hover:opacity-90"
            >
              {dict.catalog.categoryNotFoundCta}
            </Link>
          </div>
        </div>
      ) : (
        <CatalogView
          initialFilters={filters}
          initialProducts={products}
          categories={categories}
          collections={collections.map((c) => ({ slug: c.slug, name: c.name }))}
        />
      )}

      <ServiceStrip />
    </>
  );
}
