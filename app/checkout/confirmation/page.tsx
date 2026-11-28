import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderConfirmation } from "@/components/checkout/order-confirmation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageLoading } from "@/components/ui/skeleton";
import { getServerI18n } from "@/lib/i18n/server";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.checkout.confirmEyebrow,
    description: dict.checkout.confirmNoPaymentNote,
    path: "/checkout/confirmation",
    noIndex: true,
  });
}

export default async function ConfirmationPage() {
  const { dict } = await getServerI18n();
  return (
    <>
      <div className="container-shell pt-5">
        <Breadcrumbs
          items={[
            { label: dict.checkout.breadcrumbOrderRequest, href: "/checkout" },
            { label: dict.checkout.breadcrumbConfirmation },
          ]}
        />
      </div>
      <Suspense fallback={<PageLoading label={dict.checkout.confirmRetrieving} />}>
        <OrderConfirmation />
      </Suspense>
    </>
  );
}
