"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Check,
  CircleDot,
  ClipboardCheck,
  Hammer,
  MapPin,
  Printer,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/components/providers/i18n-provider";
import { siteConfig, whatsappLink } from "@/data/site";
import { fetchVerifiedOrder } from "@/lib/orders";
import { isDynamicMediaSrc } from "@/lib/utils";
import { sweepPage } from "@/components/liquid-glass";
import type { OrderRecord } from "@/types";

export function OrderConfirmation() {
  const { dict, f, formatRwf, formatDate } = useI18n();
  const searchParams = useSearchParams();
  const reference = searchParams.get("ref") ?? "";
  const tokenParam = searchParams.get("token") ?? undefined;
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loaded, setLoaded] = useState(false);

  const timeline = [
    {
      icon: ClipboardCheck,
      title: dict.checkout.confirmStep1Title,
      description: dict.checkout.confirmStep1Desc,
    },
    {
      icon: CircleDot,
      title: dict.checkout.confirmStep2Title,
      description: dict.checkout.confirmStep2Desc,
    },
    {
      icon: Hammer,
      title: dict.checkout.confirmStep3Title,
      description: dict.checkout.confirmStep3Desc,
    },
    {
      icon: Truck,
      title: dict.checkout.confirmStep4Title,
      description: dict.checkout.confirmStep4Desc,
    },
  ];

  useEffect(() => {
    let cancelled = false;
    if (!reference) {
      setLoaded(true);
      return;
    }
    // The order fetch doubles as the Liquid Glass sweep's `work` (Phase 4's
    // single order-confirmation transition): the wave gathers while the record
    // loads and crosses as the page settles. sweepPage returns false under
    // reduced motion / without WebGL / without view transitions — the page then
    // behaves exactly as before. A rejected fetch now lands on the existing
    // verify-failure state instead of an endless skeleton.
    const work = fetchVerifiedOrder({
      reference,
      trackingToken: tokenParam,
    })
      .then((found) => {
        if (!cancelled) {
          setOrder(found);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoaded(true);
        }
      });
    sweepPage({
      at: { x: window.innerWidth / 2, y: window.innerHeight * 0.42 },
      from: "center",
      work,
      change: () => undefined,
    });
    return () => {
      cancelled = true;
    };
  }, [reference, tokenParam]);

  if (!loaded) {
    return (
      <div className="container-shell py-12">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="mt-6 h-64 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-shell py-12 sm:py-16">
        <EmptyState
          icon={<ClipboardCheck size={20} strokeWidth={1.3} aria-hidden="true" />}
          title={dict.checkout.confirmVerifyTitle}
          description={dict.checkout.confirmVerifyDesc}
          action={dict.checkout.confirmVerifyAction}
          actionHref={
            reference
              ? `/track-order?ref=${encodeURIComponent(reference)}`
              : "/track-order"
          }
          secondary={
            <Link
              href="/shop"
              className="text-[11px] uppercase tracking-[0.14em] text-accent underline decoration-border-default underline-offset-4"
            >
              {dict.checkout.confirmReturnCollection}
            </Link>
          }
        />
      </div>
    );
  }

  const deliveryLabel =
    order.customer.deliveryMethod === "kigali-white-glove"
      ? dict.checkout.methodWhiteGloveTitle
      : dict.checkout.confirmRegionalQuote;

  return (
    <div className="container-shell pb-16 pt-6">
      <div className="border border-border-default bg-bg-card">
        <div className="border-b border-border-default px-5 py-8 text-center sm:px-10 sm:py-10">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-accent/45 bg-bg-app text-accent">
            <Check size={20} strokeWidth={1.6} aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5">{dict.checkout.confirmEyebrow}</p>
          <h1 className="mt-2 font-display text-[32px] leading-tight text-fg-primary sm:text-[42px]">
            {f(dict.checkout.confirmThankYou, {
              name: order.customer.firstName,
            })}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[13px] leading-relaxed text-fg-muted">
            {f(dict.checkout.confirmReceivedBody, {
              email: order.customer.email,
            })}
          </p>

          <div className="mx-auto mt-6 flex max-w-md flex-col items-center gap-1 border border-border-default bg-bg-app px-5 py-4">
            <span className="text-[11px] uppercase tracking-[0.16em] text-fg-muted">
              {dict.checkout.confirmRefLabel}
            </span>
            <span className="font-display text-2xl tracking-[0.08em] text-fg-primary">
              {order.reference}
            </span>
            <span className="text-[11px] uppercase tracking-[0.1em] text-fg-muted">
              {f(dict.checkout.confirmPlacedOn, {
                date: formatDate(order.createdAt),
              })}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link
              href={`/track-order?ref=${order.reference}`}
              className={buttonStyles()}
            >
              {dict.checkout.confirmTrackBtn}
              <Truck size={13} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <Link href="/shop" className={buttonStyles({ variant: "light" })}>
              {dict.checkout.confirmContinueBtn}
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className={buttonStyles({ variant: "ghost" })}
            >
              <Printer size={13} strokeWidth={1.5} aria-hidden="true" />
              {dict.checkout.confirmPrintBtn}
            </button>
          </div>
        </div>

        <div className="grid gap-8 px-5 py-8 sm:px-10 lg:grid-cols-[1fr_360px]">
          <div>
            <h2 className="font-display text-2xl text-fg-primary">
              {dict.checkout.confirmWhatNext}
            </h2>
            <ol className="mt-4 space-y-4">
              {timeline.map((step, index) => (
                <li key={step.title} className="flex gap-3.5">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center border ${
                      index === 0
                        ? "border-accent bg-accent text-fg-on-accent"
                        : "border-border-default bg-bg-app text-fg-muted"
                    }`}
                  >
                    <step.icon size={14} strokeWidth={1.4} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-medium text-fg-primary">
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-fg-muted">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-8">
              <h2 className="font-display text-2xl text-fg-primary">
                {dict.checkout.confirmYourPieces}
              </h2>
              <ul className="mt-3 divide-y divide-border-default border border-border-default bg-bg-input">
                {order.lines.map((line) => (
                  <li
                    key={line.slug + line.variantSummary}
                    className="flex items-center gap-3 p-3"
                  >
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-bg-raised">
                      <Image
                        src={line.image}
                        alt={line.name}
                        fill
                        unoptimized={isDynamicMediaSrc(line.image)}
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/shop/${line.slug}`}
                        className="block truncate font-display text-[16px] text-fg-primary hover:text-accent"
                      >
                        {line.name}
                      </Link>
                      <p className="truncate text-[11px] text-fg-muted">
                        {line.variantSummary} ·{" "}
                        {f(dict.checkout.qtyShort, { qty: line.quantity })}
                      </p>
                    </div>
                    <span className="shrink-0 text-[12px] tabular-nums text-fg-primary">
                      {formatRwf(line.unitPrice * line.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 border border-border-default bg-bg-input p-4">
              <h3 className="flex items-center gap-2 font-display text-lg text-fg-primary">
                <MapPin
                  size={14}
                  strokeWidth={1.4}
                  className="text-accent"
                  aria-hidden="true"
                />
                {dict.checkout.confirmDeliveryDetails}
              </h3>
              <p className="mt-2 text-[11.5px] leading-relaxed text-fg-secondary">
                {order.customer.firstName} {order.customer.lastName}
                <br />
                {order.customer.address}
                {order.customer.landmark ? `, ${order.customer.landmark}` : ""}
                <br />
                {order.customer.district}, {order.customer.city}
                <br />
                {order.customer.phone} · {order.customer.email}
              </p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.1em] text-fg-muted">
                {deliveryLabel}
              </p>
              {order.customer.notes ? (
                <p className="mt-2 border-t border-border-default pt-2 text-[11px] leading-relaxed text-fg-muted">
                  {f(dict.checkout.confirmNotesPrefix, {
                    notes: order.customer.notes,
                  })}
                </p>
              ) : null}
            </div>
          </div>

          <aside className="space-y-3">
            <div className="border border-border-default bg-bg-input p-5">
              <h2 className="font-display text-xl text-fg-primary">
                {dict.checkout.confirmRequestSummary}
              </h2>
              <div className="mt-3 space-y-2.5 text-[11.5px]">
                <div className="flex justify-between">
                  <span className="text-fg-muted">{dict.common.subtotal}</span>
                  <span className="tabular-nums text-fg-primary">
                    {formatRwf(order.totals.subtotal)}
                  </span>
                </div>
                {order.totals.discount > 0 ? (
                  <div className="flex justify-between text-accent">
                    <span>
                      {f(dict.cart.drawerPrivilege, {
                        code: order.promoCode ?? "",
                      })}
                    </span>
                    <span className="tabular-nums">
                      −{formatRwf(order.totals.discount)}
                    </span>
                  </div>
                ) : null}
                {order.totals.careProtection > 0 ? (
                  <div className="flex justify-between">
                    <span className="text-fg-muted">
                      {dict.checkout.confirmCareShort}
                    </span>
                    <span className="tabular-nums text-fg-primary">
                      {formatRwf(order.totals.careProtection)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span className="text-fg-muted">
                    {dict.checkout.confirmLogisticsShort}
                  </span>
                  <span className="text-status-success-fg">
                    {dict.common.free}
                  </span>
                </div>
                <div className="flex justify-between border-b border-border-default pb-2.5">
                  <span className="text-fg-muted">
                    {dict.checkout.confirmVatIncluded}
                  </span>
                  <span className="tabular-nums text-fg-muted">
                    {formatRwf(order.totals.vatIncluded)}
                  </span>
                </div>
                <div className="flex items-end justify-between pt-1">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-fg-muted">
                    {dict.common.total}
                  </span>
                  <span className="font-display text-2xl tabular-nums text-fg-primary">
                    {formatRwf(order.totals.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="border border-border-default bg-bg-raised/60 p-4">
              <p className="text-[11px] leading-relaxed text-fg-secondary">
                {dict.checkout.confirmNoPaymentNote}
              </p>
            </div>

            <div className="border border-border-default bg-bg-input p-4">
              <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.nav.atelierConciergeLabel}
              </p>
              <a
                href={siteConfig.contact.phoneHref}
                className="mt-1 block font-display text-xl text-fg-primary hover:text-accent"
              >
                {siteConfig.contact.phone}
              </a>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex text-[11px] uppercase tracking-[0.12em] text-accent underline decoration-border-default underline-offset-4"
              >
                {dict.checkout.confirmWhatsappCta}
              </a>
            </div>

            <Link
              href="/shop"
              className={buttonStyles({ variant: "light", className: "w-full" })}
            >
              <ShoppingBag size={12} strokeWidth={1.4} aria-hidden="true" />
              {dict.checkout.confirmContinueCollection}
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
