import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/catalog/product-card";
import { getServerI18n } from "@/lib/i18n/server";
import { getRelatedProductsFromDb } from "@/lib/server/services/catalogue.service";
import type { Product } from "@/types";

export async function RelatedProducts({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts?: Product[];
}) {
  const [{ dict }, related] = await Promise.all([
    getServerI18n(),
    relatedProducts
      ? Promise.resolve(relatedProducts)
      : getRelatedProductsFromDb(product, 4),
  ]);

  return (
    <section className="border-t border-border-default/70 bg-bg-app py-14 sm:py-16 lg:py-20">
      <div className="container-shell">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">{dict.product.relatedEyebrow}</p>
            <h2 className="mt-2 display-title">{dict.product.relatedTitle}</h2>
          </div>
          <Link href="/shop" className="link-underline text-[10px]">
            {dict.product.relatedExploreAll}
            <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} compact />
          ))}
        </div>
      </div>
    </section>
  );
}
