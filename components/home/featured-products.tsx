import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductGrid } from "@/components/catalog/product-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { getServerI18n } from "@/lib/i18n/server";
import { getFeaturedProductsFromDb } from "@/lib/server/services/catalogue.service";
import type { Product } from "@/types";

export async function FeaturedProducts({
  products,
}: {
  products?: Product[];
}) {
  const [{ dict }, featured] = await Promise.all([
    getServerI18n(),
    products ? Promise.resolve(products) : getFeaturedProductsFromDb(8),
  ]);

  return (
    <section className="border-y border-border-default/70 bg-bg-raised/45 py-16 sm:py-20 lg:py-24">
      <div className="container-shell">
        <SectionHeading
          eyebrow={dict.home.featuredEyebrow}
          title={dict.home.featuredTitle}
          action={
            <Link href="/shop" className="link-underline text-[10px]">
              {dict.home.featuredViewAll}
              <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          }
        />
        <ProductGrid
          products={featured}
          columns={4}
          className="mt-9"
          priorityCount={2}
        />
        <p className="mt-6 text-[10px] uppercase tracking-[0.14em] text-fg-muted">
          {dict.home.featuredPricesNote}
        </p>
      </div>
    </section>
  );
}
