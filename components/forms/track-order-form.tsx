"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  CircleDot,
  ClipboardCheck,
  Hammer,
  Loader2,
  PackageCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { TextField } from "@/components/forms/field";
import { buttonStyles } from "@/components/ui/button";
import { useI18n } from "@/components/providers/i18n-provider";
import { translateStatus } from "@/lib/i18n";
import { fetchVerifiedOrder } from "@/lib/orders";
import { createTrackOrderSchema, type TrackOrderInput } from "@/lib/validation";
import type { OrderRecord } from "@/types";

export function TrackOrderForm() {
  const { dict, f, formatRwf, formatDate } = useI18n();
  const searchParams = useSearchParams();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const schema = useMemo(
    () => createTrackOrderSchema(dict.forms.validation),
    [dict.forms.validation],
  );

  const stages = [
    {
      keys: ["received"],
      title: dict.forms.trackOrder.stage1Title,
      description: dict.forms.trackOrder.stage1Desc,
      icon: ClipboardCheck,
    },
    {
      keys: ["under_review", "confirmed"],
      title: dict.forms.trackOrder.stage2Title,
      description: dict.forms.trackOrder.stage2Desc,
      icon: CircleDot,
    },
    {
      keys: ["in_production", "ready"],
      title: dict.forms.trackOrder.stage3Title,
      description: dict.forms.trackOrder.stage3Desc,
      icon: Hammer,
    },
    {
      keys: ["out_for_delivery", "delivered"],
      title: dict.forms.trackOrder.stage4Title,
      description: dict.forms.trackOrder.stage4Desc,
      icon: Truck,
    },
  ];

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TrackOrderInput>({
    resolver: zodResolver(schema),
    defaultValues: { reference: "", contact: "" },
  });

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) setValue("reference", ref);
  }, [searchParams, setValue]);

  const onSubmit = async (values: TrackOrderInput) => {
    const match = await fetchVerifiedOrder({
      reference: values.reference,
      contact: values.contact,
    });
    setOrder(match);
    setNotFound(!match);
    setHasSearched(true);
  };

  const isTerminalCancelled =
    order?.status === "cancelled" || order?.status === "rejected";

  const activeStage = order
    ? Math.max(
        0,
        stages.findIndex((stage) => stage.keys.includes(order.status)),
      )
    : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="border border-border-default bg-bg-card p-5 sm:p-6"
        >
          <h2 className="font-display text-2xl text-fg-primary">
            {dict.forms.trackOrder.findHeading}
          </h2>
          <p className="mt-1 text-[11.5px] leading-relaxed text-fg-muted">
            {dict.forms.trackOrder.findDesc}
          </p>
          <div className="mt-4 space-y-3">
            <TextField
              label={dict.forms.trackOrder.refLabel}
              placeholder={dict.forms.trackOrder.refPlaceholder}
              autoComplete="off"
              error={errors.reference?.message}
              {...register("reference")}
            />
            <TextField
              label={dict.forms.trackOrder.contactLabel}
              placeholder={dict.forms.trackOrder.contactPlaceholder}
              autoComplete="email"
              error={errors.contact?.message}
              {...register("contact")}
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className={buttonStyles({ size: "md", className: "mt-4 w-full" })}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                {dict.forms.trackOrder.verifying}
              </>
            ) : (
              dict.forms.trackOrder.submitBtn
            )}
          </button>
          <div className="mt-4 border border-border-default bg-bg-input p-3.5">
            <p className="text-[11px] leading-relaxed text-fg-muted">
              <strong className="font-medium text-fg-primary">
                {dict.forms.trackOrder.verifiedLookupStrong}
              </strong>{" "}
              {dict.forms.trackOrder.verifiedLookupBody}
            </p>
          </div>
        </form>

        <div className="mt-3 border border-border-default bg-bg-raised/60 p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
            {dict.forms.trackOrder.needHelp}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-fg-secondary">
            {dict.forms.trackOrder.needHelpBody}{" "}
            <Link
              href="/contact"
              className="text-accent underline decoration-border-default underline-offset-4"
            >
              {dict.forms.trackOrder.contactConcierge}
            </Link>
            .
          </p>
        </div>
      </div>

      <div>
        {!hasSearched ? (
          <div className="flex h-full min-h-[320px] flex-col items-center justify-center border border-dashed border-border-default bg-bg-card p-6 text-center">
            <PackageCheck
              size={22}
              strokeWidth={1.3}
              className="text-accent"
              aria-hidden="true"
            />
            <p className="mt-4 font-display text-xl text-fg-primary">
              {dict.forms.trackOrder.emptyTimelineTitle}
            </p>
            <p className="mt-2 max-w-sm text-[11.5px] leading-relaxed text-fg-muted">
              {dict.forms.trackOrder.emptyTimelineDesc}
            </p>
          </div>
        ) : order ? (
          <div className="border border-border-default bg-bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-default pb-4">
              <div>
                <p className="eyebrow">{dict.forms.trackOrder.verifiedEyebrow}</p>
                <p className="mt-1 font-display text-2xl tracking-[0.04em] text-fg-primary">
                  {order.reference}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-fg-muted">
                  {f(dict.forms.trackOrder.placedBy, {
                    date: formatDate(order.createdAt),
                    name: `${order.customer.firstName} ${order.customer.lastName}`,
                  })}
                </p>
              </div>
              <span className="bg-peach px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] text-peach-ink">
                {translateStatus(dict, order.status)}
              </span>
            </div>

            {isTerminalCancelled ? (
              <div className="mt-5 flex items-start gap-3 border border-status-error-border bg-status-error-bg p-4">
                <XCircle
                  size={16}
                  className="mt-0.5 shrink-0 text-status-error-fg"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-fg-primary">
                    {f(dict.forms.trackOrder.markedStatus, {
                      status: translateStatus(dict, order.status).toLowerCase(),
                    })}
                  </p>
                  <p className="mt-1 text-[11px] text-fg-secondary">
                    {dict.forms.trackOrder.reopenNote}
                  </p>
                </div>
              </div>
            ) : (
              <ol className="mt-5 space-y-4">
                {stages.map((stage, index) => {
                  const complete = index <= activeStage;
                  return (
                    <li key={stage.title} className="flex gap-3.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center border ${
                          complete
                            ? "border-accent bg-accent text-fg-on-accent"
                            : "border-border-default bg-bg-input text-fg-muted"
                        }`}
                      >
                        {complete ? (
                          <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                        ) : (
                          <stage.icon
                            size={13}
                            strokeWidth={1.4}
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <div className="pb-1">
                        <p
                          className={`text-[12px] font-medium ${
                            complete ? "text-fg-primary" : "text-fg-muted"
                          }`}
                        >
                          {stage.title}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-fg-muted">
                          {stage.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            {order.statusHistory && order.statusHistory.length > 0 ? (
              <div className="mt-5 border-t border-border-default pt-4">
                <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  {dict.forms.trackOrder.conciergeUpdates}
                </p>
                <ul className="mt-2.5 space-y-2">
                  {order.statusHistory.map((ev, idx) => (
                    <li
                      key={idx}
                      className="border-l border-accent/55 pl-3 text-[11px]"
                    >
                      <p className="text-fg-secondary">{ev.note}</p>
                      <p className="text-[11px] text-fg-muted">
                        {formatDate(ev.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-4 border-t border-border-default pt-4">
              <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.forms.trackOrder.requestSummary}
              </p>
              <ul className="mt-2 space-y-1.5">
                {order.lines.map((line) => (
                  <li
                    key={line.slug + line.variantSummary}
                    className="flex justify-between gap-3 text-[11px]"
                  >
                    <span className="text-fg-secondary">
                      {line.name}{" "}
                      <span className="text-fg-muted">× {line.quantity}</span>
                    </span>
                    <span className="tabular-nums text-fg-secondary">
                      {formatRwf(line.unitPrice * line.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-border-default pt-2.5">
                <span className="text-[11px] uppercase tracking-[0.12em] text-fg-muted">
                  {dict.forms.trackOrder.totalRequest}
                </span>
                <span className="font-display text-xl tabular-nums text-fg-primary">
                  {formatRwf(order.totals.total)}
                </span>
              </div>
            </div>
          </div>
        ) : notFound ? (
          <div className="flex h-full min-h-[320px] flex-col items-center justify-center border border-border-default bg-bg-card p-6 text-center">
            <p className="font-display text-2xl text-fg-primary">
              {dict.forms.trackOrder.notFoundTitle}
            </p>
            <p className="mt-2 max-w-sm text-[11.5px] leading-relaxed text-fg-muted">
              {dict.forms.trackOrder.notFoundDesc}
            </p>
            <Link
              href="/contact"
              className="mt-4 text-[11px] uppercase tracking-[0.14em] text-accent underline decoration-border-default underline-offset-4"
            >
              {dict.forms.trackOrder.askConcierge}
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
