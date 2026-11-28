import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackOrderForm } from "@/components/forms/track-order-form";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ServiceStrip } from "@/components/layout/service-strip";
import { PageLoading } from "@/components/ui/skeleton";
import { getServerI18n } from "@/lib/i18n/server";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.forms.trackOrder.breadcrumb,
    description: dict.forms.trackOrder.pageDesc,
    path: "/track-order",
    noIndex: true,
  });
}

export default async function TrackOrderPage() {
  const { dict } = await getServerI18n();
  const tr = dict.forms.trackOrder;

  return (
    <>
      <div className="container-shell pt-5">
        <Breadcrumbs items={[{ label: tr.breadcrumb }]} />
      </div>

      <section className="container-shell pb-10 pt-6 sm:pt-8">
        <p className="eyebrow">{tr.eyebrow}</p>
        <h1 className="mt-2 display-title">{tr.pageTitle}</h1>
        <p className="mt-4 max-w-xl text-[13px] leading-relaxed text-fg-secondary">
          {tr.pageDesc}
        </p>
      </section>

      <section className="container-shell pb-16">
        <Suspense fallback={<PageLoading label={tr.preparing} />}>
          <TrackOrderForm />
        </Suspense>
      </section>

      <ServiceStrip />
    </>
  );
}
