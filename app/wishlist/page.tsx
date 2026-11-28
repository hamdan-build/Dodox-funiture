import type { Metadata } from "next";
import { WishlistView } from "@/components/catalog/wishlist-view";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ServiceStrip } from "@/components/layout/service-strip";
import { getServerI18n } from "@/lib/i18n/server";
import { getPublishedProductsFromDb } from "@/lib/server/services/catalogue.service";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.nav.wishlist,
    description: dict.catalog.wishlistEmptyDesc,
    path: "/wishlist",
    noIndex: true,
  });
}

export default async function WishlistPage() {
  const [{ dict }, products] = await Promise.all([
    getServerI18n(),
    getPublishedProductsFromDb(),
  ]);
  return (
    <>
      <div className="container-shell pt-5">
        <Breadcrumbs items={[{ label: dict.nav.wishlist }]} />
      </div>
      <WishlistView products={products} />
      <ServiceStrip />
    </>
  );
}
