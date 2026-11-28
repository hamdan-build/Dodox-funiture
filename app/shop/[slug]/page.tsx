import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MonitorPlay } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ServiceStrip } from "@/components/layout/service-strip";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductReviews } from "@/components/product/product-reviews";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { RelatedProducts } from "@/components/product/related-products";
import { TechnicalBlueprint } from "@/components/product/technical-blueprint";
import { Accordion } from "@/components/ui/accordion";
import { buttonStyles } from "@/components/ui/button";
import { careSteps, siteConfig } from "@/data/site";
import {
  formatCurrencyRwf,
  translateAvailability,
  translateRoomShortName,
} from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import {
  getPublishedCategoriesFromDb,
  getPublishedProductBySlugFromDb,
  getRelatedProductsFromDb,
} from "@/lib/server/services/catalogue.service";
import { buildMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const [{ slug }, { locale, dict }] = await Promise.all([
    params,
    getServerI18n(),
  ]);
  const product = await getPublishedProductBySlugFromDb(slug);
  if (!product) {
    return buildMetadata({
      title: dict.pages.notFoundTitle,
      description: dict.pages.notFoundDesc,
      path: `/shop/${slug}`,
      noIndex: true,
    });
  }

  return buildMetadata({
    title: product.seoTitle || product.name,
    description:
      product.seoDescription ||
      `${product.description} · ${formatCurrencyRwf(product.price, locale)}`,
    path: `/shop/${product.slug}`,
    image: product.images[0]?.src,
    type: "article",
    keywords: product.tags,
  });
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, { dict }] = await Promise.all([params, getServerI18n()]);
  const [product, categories] = await Promise.all([
    getPublishedProductBySlugFromDb(slug),
    getPublishedCategoriesFromDb(),
  ]);
  if (!product) notFound();

  const related = await getRelatedProductsFromDb(product, 4);
  const category = categories.find((c) => c.slug === product.category) ?? {
    slug: product.category,
    name: product.category.replace(/-/g, " "),
  };
  const localizedCategoryName = translateRoomShortName(
    dict,
    category.slug,
    category.name,
  );

  const badges = [
    product.badge,
    product.availability === "in-stock"
      ? dict.catalog.availInStock
      : product.availability === "out-of-stock"
        ? dict.catalog.availOutOfStock
        : dict.catalog.availAtelierMadeToOrder,
  ].filter(Boolean) as string[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images[0]?.src ? [absoluteUrl(product.images[0].src)] : [],
    sku: product.sku ?? product.id,
    brand: { "@type": "Brand", name: "DODOX Furniture" },
    material: product.materials.join(", "),
    color: product.colors.map((color) => color.name).join(", "),
    offers: {
      "@type": "Offer",
      priceCurrency: "RWF",
      price: product.price,
      availability:
        product.availability === "in-stock"
          ? "https://schema.org/InStock"
          : product.availability === "out-of-stock"
            ? "https://schema.org/OutOfStock"
            : "https://schema.org/PreOrder",
      url: absoluteUrl(`/shop/${product.slug}`),
    },
    ...(product.rating && product.reviewCount
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };

  return (
    <>
      <div className="border-b border-border-subtle">
        <div className="container-shell flex flex-wrap items-center justify-between gap-3 py-4">
          <Breadcrumbs
            items={[
              { label: dict.catalog.shopBreadcrumbAll, href: "/shop" },
              {
                label: localizedCategoryName,
                href: `/shop?category=${category.slug}`,
              },
              { label: product.name },
            ]}
          />
          <div className="flex flex-wrap gap-1.5">
            {badges.map((badge) => (
              <span
                key={badge}
                className="bg-peach px-2.5 py-1 text-[8px] uppercase tracking-[0.14em] text-peach-ink"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="container-shell pb-10 pt-5 sm:pt-7">
        <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 xl:gap-14">
          <div>
            <ProductGallery
              images={product.images}
              name={product.name}
              badges={[
                dict.product.badgeSolidJoinery,
                dict.product.badgeAtelierCrafted,
              ]}
            />

            <div className="mt-4 flex flex-col gap-3 border border-border-default bg-bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-border-default text-accent">
                  <MonitorPlay size={15} strokeWidth={1.4} aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-[18px] leading-tight text-fg-primary">
                    {dict.product.conciergeCardTitle}
                  </p>
                  <p className="mt-1 max-w-sm text-[10.5px] leading-relaxed text-fg-muted">
                    {dict.product.conciergeCardDesc}
                  </p>
                </div>
              </div>
              <Link
                href="/contact"
                className={buttonStyles({
                  variant: "light",
                  size: "sm",
                  className: "shrink-0",
                })}
              >
                {dict.product.requestVideo}
              </Link>
            </div>
          </div>

          <PurchasePanel product={product} />
        </div>
      </div>

      <section className="border-y border-border-default bg-bg-subtle/40">
        <div className="container-shell grid gap-8 py-12 lg:grid-cols-2 lg:gap-14 lg:py-16">
          <div>
            <p className="eyebrow">{dict.product.pieceEyebrow}</p>
            <h2 className="mt-2 display-title">{dict.product.pieceTitle}</h2>
            <p className="mt-4 max-w-lg text-[13.5px] leading-[1.85] text-fg-secondary">
              {product.story || product.description}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {product.dimensions.slice(0, 4).map((row) => (
                <div key={row.label} className="border-l border-accent/40 pl-3">
                  <p className="text-[9px] uppercase tracking-[0.12em] text-fg-muted">
                    {row.label}
                  </p>
                  <p className="mt-1 text-[13px] text-fg-primary">{row.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {product.colors.map((color) => (
                <span
                  key={color.name}
                  className="inline-flex items-center gap-2 border border-border-default bg-bg-card px-2.5 py-1.5 text-[9px] uppercase tracking-[0.1em] text-fg-secondary"
                >
                  <span
                    className="h-3 w-3 rounded-full border border-border-strong/30"
                    style={{ backgroundColor: color.hex }}
                  />
                  {color.name}
                </span>
              ))}
            </div>
          </div>

          <div>
            <Accordion
              items={[
                {
                  title: dict.product.accCraft,
                  defaultOpen: true,
                  content: (
                    <dl className="space-y-2.5">
                      {product.specs.map((spec) => (
                        <div
                          key={spec.label}
                          className="flex justify-between gap-6 border-b border-border-subtle pb-2"
                        >
                          <dt className="text-fg-muted">{spec.label}</dt>
                          <dd className="text-right text-fg-secondary">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ),
                },
                {
                  title: dict.product.accDimensions,
                  content: (
                    <dl className="space-y-2.5">
                      {product.dimensions.map((row) => (
                        <div
                          key={row.label}
                          className="flex justify-between gap-6 border-b border-border-subtle pb-2"
                        >
                          <dt className="text-fg-muted">{row.label}</dt>
                          <dd className="text-fg-secondary">{row.value}</dd>
                        </div>
                      ))}
                      <p className="pt-1 text-[11px] text-fg-muted">
                        {dict.product.accDimensionsNote}
                      </p>
                    </dl>
                  ),
                },
                {
                  title: dict.product.accDelivery,
                  content: (
                    <div className="space-y-2">
                      <p>
                        {translateAvailability(dict, product.availability)} ·{" "}
                        {product.leadTime}. {dict.product.accDeliveryBody}
                      </p>
                      <p className="text-fg-muted">
                        {dict.product.accDeliveryRegional}
                      </p>
                    </div>
                  ),
                },
                {
                  title: dict.product.accWarranty,
                  content: (
                    <div className="space-y-3">
                      <p>{dict.product.accWarrantyBody}</p>
                      {product.care.length > 0 ? (
                        <ul className="space-y-2">
                          {product.care.map((step, idx) => (
                            <li key={idx} className="flex gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 bg-accent" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <ul className="space-y-2">
                          {careSteps.slice(0, 3).map((step) => (
                            <li key={step.title} className="flex gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 bg-accent" />
                              <span>
                                <span className="text-fg-primary">
                                  {step.title}.
                                </span>{" "}
                                {step.description}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ),
                },
              ]}
            />
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <Link
                href="/custom-atelier"
                className={buttonStyles({ className: "flex-1" })}
              >
                {dict.product.requestConfig}
                <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className={buttonStyles({ variant: "light", className: "flex-1" })}
              >
                {dict.product.bookVisit}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <TechnicalBlueprint product={product} />

      <ProductReviews product={product} />

      <RelatedProducts product={product} relatedProducts={related} />

      <section className="border-t border-border-default bg-bg-subtle/40">
        <div className="container-shell grid gap-6 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow">{dict.product.privilegeEyebrow}</p>
            <h2 className="mt-2 display-title">{dict.product.privilegeTitle}</h2>
            <p className="mt-3 max-w-md text-[13px] leading-relaxed text-fg-muted">
              {dict.product.privilegeDesc}
            </p>
          </div>
          <div className="flex flex-col gap-3 border border-border-default bg-bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.product.speakAtelier}
              </p>
              <a
                href={siteConfig.contact.phoneHref}
                className="mt-1 block font-display text-2xl text-fg-primary transition-colors hover:text-accent"
              >
                {siteConfig.contact.phone}
              </a>
            </div>
            <Link
              href="/contact"
              className={buttonStyles({ className: "shrink-0" })}
            >
              {dict.product.contactConcierge}
            </Link>
          </div>
        </div>
      </section>

      <ServiceStrip />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="relative hidden h-[260px] lg:block">
        <Image
          src="/images/rooms/living-room.jpg"
          alt="DODOX living room composition"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-espresso/55" />
        <div className="container-shell relative flex h-full flex-col items-center justify-center text-center">
          <p className="text-[9px] uppercase tracking-[0.24em] text-cream/75">
            {dict.product.promiseEyebrow}
          </p>
          <p className="mt-3 max-w-xl font-display text-3xl text-cream">
            {dict.product.promiseQuote}
          </p>
        </div>
      </section>
    </>
  );
}
