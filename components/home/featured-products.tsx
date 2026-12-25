import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Price } from "@/components/ui/price";
import { getServerI18n } from "@/lib/i18n/server";
import { translateAvailability } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import {
  getFeaturedProductsFromDb,
  getMostRequestedProductsFromDb,
} from "@/lib/server/services/catalogue.service";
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
 * Reference best-sellers band: full-bleed charcoal, section copy left, a
 * four-up photo-led product grid on the espresso surface. Ranking comes from
 * real confirmed order lines; with no orders yet the band falls back to the
 * admin-featured picks and says so honestly ("Featured pieces").
 */
export async function FeaturedProducts({
  products,
}: {
  products?: Product[];
}) {
  const [{ dict }, ranked] = await Promise.all([
    getServerI18n(),
    products ? Promise.resolve(null) : getMostRequestedProductsFromDb(4),
  ]);

  let items: Product[];
  let title: string;
  let description: string;

  if (products) {
    items = products.slice(0, 4);
    title = dict.home.featuredTitle;
    description = dict.home.featuredFallbackDescription;
  } else if (ranked && ranked.length > 0) {
    items = ranked.map((entry) => entry.product);
    title = dict.home.bestsellersTitle;
    description = dict.home.bestsellersDescription;
  } else {
    items = (await getFeaturedProductsFromDb(4)).slice(0, 4);
    title = dict.home.featuredFallbackTitle;
    description = dict.home.featuredFallbackDescription;
  }

  if (!items.length) return null;

  return (
    <section
      className="band-dark bg-espresso py-14 sm:py-16 lg:py-20"
      aria-labelledby="featured-heading"
    >
      <div className="container-shell">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="max-w-md">
            <h2
              id="featured-heading"
              className="display-title text-cream"
              data-reveal
            >
              {title}
            </h2>
            <p
              className="mt-3 text-[13px] leading-relaxed text-cream/65 sm:text-[14px]"
              data-reveal
              style={{ transitionDelay: "0.06s" }}
            >
              {description}
            </p>
          </div>
          <Link
            href="/shop"
            className="link-underline shrink-0 text-[13px] text-cream"
          >
            {dict.home.featuredViewAll}
            <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
          {items.map((product, index) => (
            <Link
              key={product.slug}
              href={`/shop/${product.slug}`}
              className="group data-reveal"
              style={{ transitionDelay: `${Math.min(index, 5) * 0.045}s` }}
              aria-label={product.name}
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-cream/[0.06]">
                <Image
                  src={product.images[0].src}
                  alt={product.images[0].alt}
                  fill
                  unoptimized={isDynamicMediaSrc(product.images[0].src)}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-3.5">
                <h3 className="line-clamp-2 text-[14px] font-medium leading-snug text-cream">
                  {product.name}
                </h3>
                <p className="mt-0.5 truncate text-[12px] text-cream/55">
                  {product.subtitle}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <Price value={product.price} size="sm" />
                  </div>
                  <div className="shrink-0 text-right">
                    <Availability dict={dict} product={product} />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <p className="mt-6 text-[12px] text-cream/55">
          {dict.home.featuredPricesNote}
        </p>
      </div>
    </section>
  );
}
