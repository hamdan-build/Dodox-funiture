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
    <p className="mt-1 text-[12px] text-fg-muted">
      {translateAvailability(dict, product.availability)}
    </p>
  );
}

/**
 * Editorial composition: one large piece beside an index of three —
 * not a uniform card grid.
 */
export async function FeaturedProducts({
  products,
}: {
  products?: Product[];
}) {
  const [{ dict }, featured] = await Promise.all([
    getServerI18n(),
    products ? Promise.resolve(products) : getFeaturedProductsFromDb(4),
  ]);
  const [lead, ...rest] = featured;

  if (!lead) return null;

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

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Link
            href={`/shop/${lead.slug}`}
            className="group block"
            aria-label={lead.name}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-bg-raised">
              <Image
                src={lead.images[0].src}
                alt={lead.images[0].alt}
                fill
                priority
                unoptimized={isDynamicMediaSrc(lead.images[0].src)}
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <div>
                <h3 className="font-display text-[22px] font-semibold tracking-[-0.01em] text-fg-primary sm:text-[26px]">
                  {lead.name}
                </h3>
                <p className="mt-1 text-[13px] text-fg-muted">
                  {lead.subtitle}
                </p>
              </div>
              <div className="text-right">
                <Price value={lead.price} size="md" />
                <Availability dict={dict} product={lead} />
              </div>
            </div>
          </Link>
        </div>

        <div className="divide-y divide-border-default border-y border-border-default lg:col-span-5 lg:border-y-0">
          {rest.map((product) => (
            <Link
              key={product.slug}
              href={`/shop/${product.slug}`}
              className="group flex items-center gap-4 py-4 lg:py-5"
            >
              <div className="relative aspect-square w-20 shrink-0 overflow-hidden bg-bg-raised sm:w-24">
                <Image
                  src={product.images[0].src}
                  alt={product.images[0].alt}
                  fill
                  unoptimized={isDynamicMediaSrc(product.images[0].src)}
                  sizes="96px"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-display text-[17px] font-semibold tracking-[-0.01em] text-fg-primary">
                  {product.name}
                </h3>
                <p className="truncate text-[13px] text-fg-muted">
                  {product.subtitle}
                </p>
                <Availability dict={dict} product={product} />
              </div>
              <div className="shrink-0 text-right">
                <Price value={product.price} size="sm" />
              </div>
            </Link>
          ))}
          <p className="py-4 text-[12px] text-fg-muted lg:py-5">
            {dict.home.featuredPricesNote}
          </p>
        </div>
      </div>
    </section>
  );
}
