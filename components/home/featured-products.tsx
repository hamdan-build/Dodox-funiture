import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Price } from "@/components/ui/price";
import { SectionHeading } from "@/components/ui/section-heading";
import { getServerI18n } from "@/lib/i18n/server";
import { translateAvailability } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import { getFeaturedProductsFromDb } from "@/lib/server/services/catalogue.service";
import { isDynamicMediaSrc } from "@/lib/utils";
import type { Product } from "@/types";

function Availability({
  dict,
  product,
}: {
  dict: Dictionary;
  product: Product;
}) {
  return (
    <p className="text-[12px] text-fg-muted">
      {translateAvailability(dict, product.availability)}
    </p>
  );
}

/**
 * Reference best-sellers block: shared-hairline bordered cells (table-like
 * grid), light image zone, name + price + availability stacked below-left.
 * No badges, no floating cards.
 */
export async function FeaturedProducts({
  products,
}: {
  products?: Product[];
}) {
  const [{ dict }, featured] = await Promise.all([
    getServerI18n(),
    products ? Promise.resolve(products) : getFeaturedProductsFromDb(6),
  ]);
  // A single composed row: cap at four so the grid never leaves orphan cells
  // (four columns at lg, two at sm — 2×2 on tablet).
  const items = featured.slice(0, 4);

  if (!items.length) return null;

  return (
    <section className="container-shell py-14 sm:py-16 lg:py-20">
      <SectionHeading
        title={dict.home.featuredTitle}
        action={
          <Link href="/shop" className="link-underline text-[13px]">
            {dict.home.featuredViewAll}
            <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        }
      />

      <div className="mt-8 grid grid-cols-1 border-l border-t border-border-default sm:grid-cols-2 lg:grid-cols-4">
        {items.map((product, index) => (
          <Link
            key={product.slug}
            href={`/shop/${product.slug}`}
            className="group data-reveal border-b border-r border-border-default p-3 transition-colors duration-200 ease-out hover:bg-bg-subtle/60 sm:p-4"
            style={{ transitionDelay: `${Math.min(index, 5) * 0.06}s` }}
            aria-label={product.name}
          >
            <div className="relative aspect-square w-full overflow-hidden bg-bg-subtle">
              <Image
                src={product.images[0].src}
                alt={product.images[0].alt}
                fill
                unoptimized={isDynamicMediaSrc(product.images[0].src)}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="mt-4 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="line-clamp-2 text-[14px] font-medium leading-snug text-fg-primary sm:text-[15px]">
                  {product.name}
                </h3>
                <p className="mt-0.5 truncate text-[12px] text-fg-muted">
                  {product.subtitle}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <Price value={product.price} size="sm" />
              </div>
            </div>
            <div className="mt-2.5">
              <Availability dict={dict} product={product} />
            </div>
          </Link>
        ))}
      </div>

      <p className="mt-4 text-[12px] text-fg-muted">
        {dict.home.featuredPricesNote}
      </p>
    </section>
  );
}
