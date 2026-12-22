import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ServiceStrip } from "@/components/layout/service-strip";
import { getServerI18n } from "@/lib/i18n/server";
import { getFeaturedProductsFromDb } from "@/lib/server/services/catalogue.service";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.cart.breadcrumb,
    description: dict.cart.emptyDesc,
    path: "/cart",
    noIndex: true,
  });
}

export default async function CartPage() {
  const [{ dict }, recommended] = await Promise.all([
    getServerI18n(),
    getFeaturedProductsFromDb(4),
  ]);
  return (
    <>
      <div className="container-shell pt-5">
        <Breadcrumbs items={[{ label: dict.cart.breadcrumb }]} />
      </div>
      <CartView recommendedProducts={recommended} />
      <ServiceStrip />
    </>
  );
}
