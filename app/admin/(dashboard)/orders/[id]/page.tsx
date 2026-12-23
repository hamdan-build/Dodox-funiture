"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, MessageSquarePlus, Printer } from "lucide-react";
import { apiRequest } from "@/components/admin/api-client";
import {
  adminPrimaryBtn,
  adminSecondaryBtn,
  adminSelectClass,
  adminTextareaClass,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { translateStatus } from "@/lib/i18n";
import {
  canTransitionOrderStatus,
  PAYMENT_STATUS_TRANSITIONS,
} from "@/lib/orders";
import { useUiStore } from "@/store/ui";

interface OrderDetailPayload {
  order: {
    id: string;
    reference: string;
    customerId: string | null;
    customerEmail: string;
    customerPhone: string;
    customerFirstName: string;
    customerLastName: string;
    status: string;
    paymentStatus: string;
    itemCount: number;
    subtotalAmount: number;
    discountAmount: number;
    careProtectionEnabled: boolean;
    careProtectionAmount: number;
    deliveryAmount: number;
    vatAmount: number;
    totalAmount: number;
    couponCode: string | null;
    deliveryMethod: string;
    customerNotes: string | null;
    createdAt: string;
  };
  address: {
    recipientName: string;
    email: string;
    phone: string;
    city: string;
    district: string;
    addressLine: string;
    landmark: string | null;
  } | null;
  items: Array<{
    id: string;
    productName: string;
    productSlug: string;
    productSku: string | null;
    productImage: string;
    variantSummary: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    leadTimeAtOrder: string;
  }>;
  history: Array<{
    id: string;
    fromStatus: string | null;
    toStatus: string;
    note: string | null;
    isCustomerVisible: boolean;
    actorName: string;
    createdAt: string;
  }>;
  notes: Array<{
    id: string;
    body: string;
    authorName: string;
    createdAt: string;
  }>;
}

const ALL_STATUS_VALUES = [
  "received",
  "under_review",
  "confirmed",
  "in_production",
  "ready",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "rejected",
] as const;

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { dict, f, formatRwf, formatDate } = useI18n();
  const o = dict.admin.orders;
  const pushToast = useUiStore((s) => s.pushToast);

  const [detail, setDetail] = useState<OrderDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [nextStatus, setNextStatus] = useState("received");
  const [statusNote, setStatusNote] = useState("");
  const [customerVisible, setCustomerVisible] = useState(true);
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [savingStatus, setSavingStatus] = useState(false);

  const [paymentTarget, setPaymentTarget] = useState("");
  const [savingPayment, setSavingPayment] = useState(false);

  const [internalNote, setInternalNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest<OrderDetailPayload>(
        `/api/admin/orders/${id}`,
      );
      setDetail(data);
      setNextStatus(data.order.status);
    } catch (err) {
      pushToast({
        title: o.toastLoadError,
        description: err instanceof Error ? err.message : undefined,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [id, pushToast, o.toastLoadError]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStatus(true);
    try {
      const updated = await apiRequest<OrderDetailPayload>(
        `/api/admin/orders/${id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: nextStatus,
            note: statusNote || undefined,
            isCustomerVisible: customerVisible,
            notifyCustomer,
          }),
        },
      );
      setDetail(updated);
      setStatusNote("");
      pushToast({
        title: f(o.toastOrderUpdated, {
          ref: updated.order.reference,
          status: translateStatus(dict, nextStatus),
        }),
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: o.toastStatusFailed,
        description: err instanceof Error ? err.message : undefined,
        variant: "error",
      });
    } finally {
      setSavingStatus(false);
    }
  };

  const handleAddInternalNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!internalNote.trim()) return;
    setSavingNote(true);
    try {
      const updated = await apiRequest<OrderDetailPayload>(
        `/api/admin/orders/${id}`,
        {
          method: "POST",
          body: JSON.stringify({ body: internalNote }),
        },
      );
      setDetail(updated);
      setInternalNote("");
      pushToast({ title: o.toastNoteSaved, variant: "success" });
    } catch (err) {
      pushToast({
        title: o.toastNoteFailed,
        description: err instanceof Error ? err.message : undefined,
        variant: "error",
      });
    } finally {
      setSavingNote(false);
    }
  };

  if (loading || !detail) {
    return (
      <div className="h-80 animate-pulse border border-border-default bg-bg-card" />
    );
  }

  const { order, address, items, history, notes } = detail;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-default pb-5 print:border-b-2">
        <div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-fg-muted hover:text-fg-primary print:hidden"
          >
            <ArrowLeft size={13} aria-hidden="true" />
            {o.backToOrders}
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl text-fg-primary">
              {order.reference}
            </h1>
            <StatusBadge status={order.status} />
            <StatusBadge
              status={order.paymentStatus}
              label={translateStatus(dict, order.paymentStatus)}
            />
          </div>
          <p className="mt-1 text-xs text-fg-muted">
            {f(o.submittedNoPayment, { date: formatDate(order.createdAt) })}
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className={`${adminSecondaryBtn} print:hidden`}
        >
          <Printer size={14} aria-hidden="true" />
          {o.printSheet}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="border border-border-default bg-bg-card p-5">
            <h2 className="font-display text-xl text-fg-primary">
              {f(o.requestedPiecesHeading, { count: order.itemCount })}
            </h2>
            <div className="mt-4 divide-y divide-border-subtle">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 py-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="h-16 w-14 shrink-0 border border-border-default object-cover print:hidden"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-fg-primary">
                      {item.productName}
                    </p>
                    <p className="text-xs text-fg-muted">
                      SKU: {item.productSku ?? "—"} · {item.variantSummary}
                    </p>
                    <p className="text-[11px] text-fg-muted">
                      {f(o.leadTimeSnapshot, {
                        leadTime: item.leadTimeAtOrder,
                      })}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="text-fg-muted">
                      {formatRwf(item.unitPrice)} × {item.quantity}
                    </p>
                    <p className="mt-0.5 font-medium text-fg-primary">
                      {formatRwf(item.lineTotal)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-border-default pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-fg-muted">{dict.common.subtotal}</span>
                <span className="text-fg-primary">
                  {formatRwf(order.subtotalAmount)}
                </span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-accent">
                  <span>
                    {f(dict.cart.drawerPrivilege, {
                      code: order.couponCode ?? "",
                    })}
                  </span>
                  <span>−{formatRwf(order.discountAmount)}</span>
                </div>
              )}
              {order.careProtectionAmount > 0 && (
                <div className="flex justify-between">
                  <span className="text-fg-muted">{dict.cart.careTitle}</span>
                  <span className="text-fg-primary">
                    {formatRwf(order.careProtectionAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-fg-muted">
                  {dict.checkout.confirmVatIncluded}
                </span>
                <span className="text-fg-muted">
                  {formatRwf(order.vatAmount)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border-default pt-2.5 text-sm font-medium text-fg-primary">
                <span>{o.grandTotal}</span>
                <span className="font-display text-2xl">
                  {formatRwf(order.totalAmount)}
                </span>
              </div>
            </div>
          </section>

          <section className="border border-border-default bg-bg-card p-5">
            <h2 className="flex items-center gap-2 font-display text-xl text-fg-primary">
              <MapPin size={16} className="text-accent" aria-hidden="true" />
              {o.clientDeliverySpec}
            </h2>
            <div className="mt-3 grid gap-4 text-xs sm:grid-cols-2">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  {o.clientContact}
                </p>
                <p className="mt-1 font-medium text-fg-primary">
                  {order.customerFirstName} {order.customerLastName}
                </p>
                <p className="text-fg-secondary">{order.customerEmail}</p>
                <p className="text-fg-secondary">{order.customerPhone}</p>
                {order.customerId && (
                  <Link
                    href={`/admin/customers/${order.customerId}`}
                    className="mt-2 inline-block text-[11px] uppercase tracking-[0.14em] text-accent underline print:hidden"
                  >
                    {o.openCustomerProfile}
                  </Link>
                )}
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  {dict.checkout.deliveryAddress}
                </p>
                {address ? (
                  <p className="mt-1 leading-relaxed text-fg-secondary">
                    {address.addressLine}
                    {address.landmark ? `, ${address.landmark}` : ""}
                    <br />
                    {address.district}, {address.city}
                  </p>
                ) : null}
                <p className="mt-1.5 text-[11px] uppercase tracking-[0.12em] text-accent">
                  {order.deliveryMethod === "kigali-white-glove"
                    ? dict.checkout.methodWhiteGloveTitle
                    : dict.checkout.confirmRegionalQuote}
                </p>
              </div>
            </div>
            {order.customerNotes && (
              <div className="mt-4 border-t border-border-subtle pt-3 text-xs">
                <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  {o.clientDeliveryNotes}
                </p>
                <p className="mt-1 text-fg-secondary">{order.customerNotes}</p>
              </div>
            )}
          </section>

          <section className="border border-border-default bg-bg-card p-5">
            <h2 className="font-display text-xl text-fg-primary">
              {o.auditTrailHeading}
            </h2>
            <ol className="mt-4 space-y-3 text-xs">
              {history.map((h) => (
                <li
                  key={h.id}
                  className="border-l-2 border-accent/55 py-0.5 pl-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={h.toStatus} />
                      <span className="text-[11px] text-fg-muted">
                        {h.actorName}
                      </span>
                    </div>
                    <span className="text-[11px] text-fg-muted">
                      {formatDate(h.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-fg-secondary">{h.note}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-6 print:hidden">
          <form
            onSubmit={handleStatusUpdate}
            className="space-y-4 border border-border-default bg-bg-card p-5"
          >
            <h2 className="font-display text-xl text-fg-primary">
              {o.updateStatusHeading}
            </h2>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {o.nextStatusLabel}
              </label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className={adminSelectClass}
              >
                {ALL_STATUS_VALUES.filter(
                  (st) =>
                    st === detail.order.status ||
                    canTransitionOrderStatus(detail.order.status, st),
                ).map((st) => (
                  <option key={st} value={st}>
                    {translateStatus(dict, st)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {o.statusNoteLabel}
              </label>
              <textarea
                rows={3}
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder={o.statusNotePlaceholder}
                className={adminTextareaClass}
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-fg-primary">
              <input
                type="checkbox"
                checked={customerVisible}
                onChange={(e) => setCustomerVisible(e.target.checked)}
                className="accent-accent"
              />
              {o.showOnTrackOrder}
            </label>
            <label className="flex items-center gap-2 text-xs text-fg-primary">
              <input
                type="checkbox"
                checked={notifyCustomer}
                onChange={(e) => setNotifyCustomer(e.target.checked)}
                className="accent-accent"
              />
              {o.sendStatusEmail}
            </label>
            <button
              type="submit"
              disabled={savingStatus}
              className={`${adminPrimaryBtn} w-full`}
            >
              {savingStatus ? o.updatingStatus : o.saveStatusBtn}
            </button>
          </form>

          {(() => {
            const paymentOptions = (
              PAYMENT_STATUS_TRANSITIONS[detail.order.paymentStatus] ?? []
            ).filter((st) => st !== detail.order.paymentStatus);
            if (paymentOptions.length === 0) return null;
            return (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!paymentTarget) return;
                  setSavingPayment(true);
                  try {
                    const updated = await apiRequest<OrderDetailPayload>(
                      `/api/admin/orders/${id}`,
                      {
                        method: "PATCH",
                        body: JSON.stringify({
                          paymentStatus: paymentTarget,
                        }),
                      },
                    );
                    setDetail(updated);
                    setPaymentTarget("");
                    pushToast({
                      title: f(o.toastPaymentUpdated, {
                        ref: updated.order.reference,
                        status: translateStatus(dict, paymentTarget),
                      }),
                      variant: "success",
                    });
                  } catch (err) {
                    pushToast({
                      title: o.toastPaymentFailed,
                      description:
                        err instanceof Error ? err.message : undefined,
                      variant: "error",
                    });
                  } finally {
                    setSavingPayment(false);
                  }
                }}
                className="space-y-4 border border-border-default bg-bg-card p-5"
              >
                <h2 className="font-display text-xl text-fg-primary">
                  {o.paymentHeading}
                </h2>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                    {o.paymentLabel}
                  </label>
                  <select
                    value={paymentTarget}
                    onChange={(e) => setPaymentTarget(e.target.value)}
                    className={adminSelectClass}
                  >
                    <option value="">
                      {f(o.paymentCurrent, {
                        status: translateStatus(
                          dict,
                          detail.order.paymentStatus,
                        ),
                      })}
                    </option>
                    {paymentOptions.map((st) => (
                      <option key={st} value={st}>
                        {translateStatus(dict, st)}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={savingPayment || !paymentTarget}
                  className={`${adminPrimaryBtn} w-full`}
                >
                  {savingPayment ? o.updatingPayment : o.paymentUpdateBtn}
                </button>
              </form>
            );
          })()}

          <section className="space-y-4 border border-border-default bg-bg-card p-5">
            <h2 className="flex items-center gap-2 font-display text-xl text-fg-primary">
              <MessageSquarePlus
                size={16}
                className="text-accent"
                aria-hidden="true"
              />
              {o.internalNotesHeading}
            </h2>
            <p className="text-[11px] text-fg-muted">{o.internalNotesHint}</p>
            <form onSubmit={handleAddInternalNote} className="space-y-2.5">
              <textarea
                rows={3}
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                placeholder={o.internalNotesPlaceholder}
                className={adminTextareaClass}
              />
              <button
                type="submit"
                disabled={savingNote}
                className={`${adminSecondaryBtn} w-full`}
              >
                {savingNote ? dict.common.saving : o.addPrivateNoteBtn}
              </button>
            </form>

            {notes.length > 0 && (
              <div className="space-y-2.5 border-t border-border-default pt-3">
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="border border-border-default bg-bg-input p-3 text-xs"
                  >
                    <p className="whitespace-pre-wrap text-fg-primary">
                      {n.body}
                    </p>
                    <p className="mt-1.5 text-[11px] text-fg-muted">
                      {n.authorName} · {formatDate(n.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
