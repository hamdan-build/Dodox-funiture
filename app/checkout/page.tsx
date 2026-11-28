import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ServiceStrip } from "@/components/layout/service-strip";
import { getServerI18n } from "@/lib/i18n/server";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.checkout.breadcrumbOrderRequest,
    description: dict.checkout.noPaymentBody,
    path: "/checkout",
    noIndex: true,
  });
}

export default async function CheckoutPage() {
  const { dict } = await getServerI18n();
  return (
    <>
      <div className="container-shell pt-5">
        <Breadcrumbs
          items={[
            { label: dict.cart.breadcrumb, href: "/cart" },
            { label: dict.checkout.breadcrumbOrderRequest },
          ]}
        />
      </div>
      <CheckoutView />
      <ServiceStrip />
    </>
  );
}
