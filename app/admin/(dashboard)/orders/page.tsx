"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Download, Eye, Loader2, X } from "lucide-react";
import { apiRequest } from "@/components/admin/api-client";
import {
  adminCompactBtn,
  AdminEmptyState,
  adminFilterPillClass,
  adminInputClass,
  AdminPageHeader,
  adminSecondaryBtn,
  adminSelectClass,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { translateStatus } from "@/lib/i18n";
import { useUiStore } from "@/store/ui";

interface AdminOrderRow {
  id: string;
  reference: string;
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  customerPhone: string;
  status: string;
  paymentStatus: string;
  itemCount: number;
  totalAmount: number;
  deliveryMethod: string;
  createdAt: string;
}

interface AdminOrderDetailPayload {
  order: AdminOrderRow & {
    subtotalAmount: number;
    deliveryAmount: number;
    deliveryMethod: string;
    notes: string | null;
  };
  address: {
    recipientName: string;
    phone: string;
    email: string;
    city: string;
    district: string;
    addressLine: string;
    landmark: string | null;
  } | null;
  items: Array<{
    id: string;
    productName: string;
    variantSummary: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  history: Array<{
    id: string;
    toStatus: string;
    note: string | null;
    createdAt: string;
    actorName: string;
  }>;
  notes: Array<{
    id: string;
    body: string;
    authorName: string;
    createdAt: string;
  }>;
}

const FILTER_STATUSES = [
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

export default function AdminOrdersPage() {
  const { dict, f, formatRwf, formatDate } = useI18n();
  const o = dict.admin.orders;
  const pushToast = useUiStore((s) => s.pushToast);
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  // Real per-status totals for the tab pills (counted from the same API under
  // the active search/date window, never estimated).
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  // Reference drawer: order detail opens beside the list instead of a page jump.
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminOrderDetailPayload | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(false);

  const buildQueryString = useCallback(() => {
    const qs = new URLSearchParams();
    if (status !== "all") qs.set("status", status);
    if (query.trim()) qs.set("q", query.trim());
    if (fromDate) qs.set("from", fromDate);
    if (toDate) qs.set("to", toDate);
    return qs.toString();
  }, [status, query, fromDate, toDate]);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = buildQueryString();
      const res = await apiRequest<{ orders: AdminOrderRow[] }>(
        `/api/admin/orders?${qs}`,
      );
      setOrders(res.orders);
    } catch (err) {
      pushToast({
        title: o.toastLoadError,
        description: err instanceof Error ? err.message : undefined,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [buildQueryString, pushToast, o.toastLoadError]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const loadCounts = useCallback(async () => {
    const qs = new URLSearchParams();
    if (query.trim()) qs.set("q", query.trim());
    if (fromDate) qs.set("from", fromDate);
    if (toDate) qs.set("to", toDate);
    try {
      const res = await apiRequest<{ orders: AdminOrderRow[] }>(
        `/api/admin/orders?${qs}`,
      );
      const next: Record<string, number> = { all: res.orders.length };
      for (const st of FILTER_STATUSES) next[st] = 0;
      for (const order of res.orders) {
        next[order.status] = (next[order.status] ?? 0) + 1;
      }
      setCounts(next);
    } catch {
      // Counts are an enhancement; loadOrders already surfaces load failures.
      setCounts(null);
    }
  }, [query, fromDate, toDate]);

  useEffect(() => {
    loadCounts();
  }, [loadCounts]);

  const openDrawer = useCallback(async (id: string) => {
    setDrawerId(id);
    setDetail(null);
    setDetailError(false);
    setDetailLoading(true);
    try {
      setDetail(await apiRequest<AdminOrderDetailPayload>(`/api/admin/orders/${id}`));
    } catch {
      setDetailError(true);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!drawerId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerId(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerId]);

  const exportUrl = `/api/admin/orders/export?${buildQueryString()}`;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow={o.eyebrow}
        title={o.title}
        description={o.desc}
        actions={
          <a href={exportUrl} className={adminSecondaryBtn}>
            <Download size={14} aria-hidden="true" />
            {dict.common.exportCsv}
          </a>
        }
      />

      {/* Status tabs with real counts — the reference's primary list filter. */}
      <div
        role="tablist"
        aria-label={o.allStatuses}
        className="flex flex-wrap items-center gap-1.5"
      >
        {(["all", ...FILTER_STATUSES] as const).map((tab) => {
          const active = status === tab;
          const label =
            tab === "all" ? o.allTab : translateStatus(dict, tab);
          const count = counts?.[tab];
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatus(tab)}
              className={adminFilterPillClass(active)}
            >
              {label}
              {count !== undefined ? (
                <span
                  className={
                    "rounded-full px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums " +
                    (active
                      ? "bg-bg-card/15 text-bg-card"
                      : "bg-bg-raised text-fg-muted")
                  }
                >
                  {count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 border border-border-default bg-bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={o.searchPlaceholder}
          className={adminInputClass}
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={adminSelectClass}
        >
          <option value="all">{o.allStatuses}</option>
          {FILTER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {translateStatus(dict, st)}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          aria-label={o.fromDate}
          className={adminInputClass}
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          aria-label={o.toDate}
          className={adminInputClass}
        />
      </div>

      {loading ? (
        <div className="h-72 animate-pulse border border-border-default bg-bg-card" />
      ) : orders.length === 0 ? (
        <AdminEmptyState title={o.emptyTitle} description={o.emptyDesc} />
      ) : (
        <>
        <ul className="border border-border-default bg-bg-card sm:hidden">
          {orders.map((order) => (
            <li
              key={order.id}
              className="border-b border-border-default px-4 py-3.5 last:border-b-0"
            >
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => openDrawer(order.id)}
                  className="font-mono font-medium text-fg-primary hover:text-accent"
                >
                  {order.reference}
                </button>
                <span className="shrink-0 text-[12px] text-fg-muted">
                  {formatDate(order.createdAt)}
                </span>
              </div>
              <p className="mt-1 text-[13px] font-medium text-fg-primary">
                {order.customerFirstName} {order.customerLastName}
              </p>
              <p className="truncate text-[12px] text-fg-muted">
                {order.customerEmail} · {order.customerPhone}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <StatusBadge status={order.status} />
                <StatusBadge
                  status={order.paymentStatus}
                  label={
                    order.paymentStatus === "confirmed_offline"
                      ? o.confirmedOffline
                      : o.unpaidRequest
                  }
                />
                <span className="ml-auto font-medium tabular-nums text-fg-primary">
                  {formatRwf(order.totalAmount)}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-3">
                <span className="text-[12px] text-fg-muted">
                  {f(order.itemCount === 1 ? o.piecesSingular : o.piecesPlural, {
                    count: order.itemCount,
                  })}
                </span>
                <Link href={`/admin/orders/${order.id}`} className={adminCompactBtn}>
                  <Eye size={12} aria-hidden="true" />
                  {o.manage}
                </Link>
              </div>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto border border-border-default bg-bg-card sm:block">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="border-b border-border-default bg-bg-raised/60 text-[12px] text-fg-muted">
              <tr>
                <th className="px-4 py-3">{dict.admin.dashboard.colReference}</th>
                <th className="px-4 py-3">{dict.admin.dashboard.colClient}</th>
                <th className="px-4 py-3">{dict.admin.dashboard.colPlaced}</th>
                <th className="px-4 py-3">{o.colItemsTotal}</th>
                <th className="px-4 py-3">{o.colFulfilment}</th>
                <th className="px-4 py-3">{o.colPayment}</th>
                <th className="px-4 py-3 text-right">{o.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-bg-hover/65">
                  <td className="px-4 py-3.5 font-mono font-medium text-fg-primary">
                    <button
                      type="button"
                      onClick={() => openDrawer(order.id)}
                      className="hover:text-accent hover:underline"
                    >
                      {order.reference}
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-fg-primary">
                      {order.customerFirstName} {order.customerLastName}
                    </p>
                    <p className="text-[12px] text-fg-muted">
                      {order.customerEmail} · {order.customerPhone}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-fg-muted">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-fg-primary">
                      {formatRwf(order.totalAmount)}
                    </p>
                    <p className="text-[12px] text-fg-muted">
                      {f(
                        order.itemCount === 1
                          ? o.piecesSingular
                          : o.piecesPlural,
                        { count: order.itemCount },
                      )}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge
                      status={order.paymentStatus}
                      label={
                        order.paymentStatus === "confirmed_offline"
                          ? o.confirmedOffline
                          : o.unpaidRequest
                      }
                    />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className={adminCompactBtn}
                    >
                      <Eye size={12} aria-hidden="true" />
                      {o.manage}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      {/* Reference detail drawer — stays inside the list, full record one click away. */}
      {drawerId ? (
        <div
          className="fixed inset-0 z-[70] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={o.title}
        >
          <div
            aria-hidden="true"
            onClick={() => setDrawerId(null)}
            className="fixed inset-0 bg-overlay/80 backdrop-blur-[1px]"
          />
          <div className="relative z-10 flex h-full w-full max-w-[560px] flex-col border-l border-border-default bg-bg-card shadow-[var(--shadow-modal)] animate-slide-in-right">
            <div className="flex items-start justify-between gap-3 border-b border-border-default px-4 py-3.5">
              <div className="min-w-0">
                <p className="font-mono text-[14px] font-semibold text-fg-primary">
                  {detail?.order.reference ?? drawerId}
                </p>
                {detail ? (
                  <p className="mt-0.5 truncate text-[12px] text-fg-muted">
                    {detail.order.customerFirstName}{" "}
                    {detail.order.customerLastName} ·{" "}
                    {formatDate(detail.order.createdAt)}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setDrawerId(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center border border-border-default bg-bg-input text-fg-muted transition-colors hover:border-border-strong hover:bg-bg-hover hover:text-fg-primary"
                aria-label={dict.common.closeDialog}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {detailLoading ? (
                <p className="flex items-center gap-2 text-[12px] text-fg-muted">
                  <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                  {o.drawerLoading}
                </p>
              ) : detailError || !detail ? (
                <p className="text-[12px] text-status-error-fg">{o.drawerError}</p>
              ) : (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={detail.order.status} />
                    <StatusBadge
                      status={detail.order.paymentStatus}
                      label={
                        detail.order.paymentStatus === "confirmed_offline"
                          ? o.confirmedOffline
                          : o.unpaidRequest
                      }
                    />
                    <span className="ml-auto font-display text-[20px] leading-none text-fg-primary">
                      {formatRwf(detail.order.totalAmount)}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-fg-muted">
                      {o.requestedPiecesHeading}
                    </h3>
                    <ul className="mt-2 divide-y divide-border-subtle border-y border-border-subtle">
                      {detail.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start justify-between gap-3 py-2 text-[12px]"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-fg-primary">
                              {item.productName}
                            </p>
                            <p className="text-[11.5px] text-fg-muted">
                              {item.variantSummary
                                ? `${item.variantSummary} · `
                                : ""}
                              {item.quantity} × {formatRwf(item.unitPrice)}
                            </p>
                          </div>
                          <span className="shrink-0 tabular-nums text-fg-primary">
                            {formatRwf(item.lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 space-y-1 text-[12px]">
                      <div className="flex justify-between">
                        <span className="text-fg-muted">{o.subtotalLabel}</span>
                        <span className="tabular-nums text-fg-primary">
                          {formatRwf(detail.order.subtotalAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-fg-muted">{o.deliveryLabel}</span>
                        <span className="tabular-nums text-fg-primary">
                          {formatRwf(detail.order.deliveryAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-border-default pt-1 font-medium">
                        <span className="text-fg-primary">{o.grandTotal}</span>
                        <span className="tabular-nums text-fg-primary">
                          {formatRwf(detail.order.totalAmount)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {detail.address ? (
                    <div>
                      <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-fg-muted">
                        {o.clientDeliverySpec}
                      </h3>
                      <div className="mt-2 space-y-1 text-[12px]">
                        <p className="font-medium text-fg-primary">
                          {detail.address.recipientName}
                        </p>
                        <p className="text-fg-muted">
                          {detail.address.phone} · {detail.address.email}
                        </p>
                        <p className="text-fg-secondary">
                          {detail.address.addressLine}, {detail.address.district},{" "}
                          {detail.address.city}
                          {detail.address.landmark
                            ? ` · ${detail.address.landmark}`
                            : ""}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  <div>
                    <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-fg-muted">
                      {o.auditTrailHeading}
                    </h3>
                    <ol className="mt-2 space-y-2.5 border-l border-border-default pl-3">
                      {detail.history.map((entry) => (
                        <li key={entry.id} className="text-[12px]">
                          <div className="flex items-center gap-2">
                            <StatusBadge status={entry.toStatus} />
                            <span className="text-[11.5px] text-fg-muted">
                              {formatDate(entry.createdAt)}
                            </span>
                          </div>
                          {entry.note ? (
                            <p className="mt-1 text-fg-secondary">{entry.note}</p>
                          ) : null}
                          <p className="mt-0.5 text-[11.5px] text-fg-muted">
                            {entry.actorName}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {detail.notes.length > 0 ? (
                    <div>
                      <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-fg-muted">
                        {o.internalNotesHeading}
                      </h3>
                      <ul className="mt-2 space-y-2">
                        {detail.notes.map((note) => (
                          <li
                            key={note.id}
                            className="border border-border-default bg-bg-raised/60 px-3 py-2 text-[12px]"
                          >
                            <p className="text-fg-secondary">{note.body}</p>
                            <p className="mt-1 text-[11.5px] text-fg-muted">
                              {note.authorName} · {formatDate(note.createdAt)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-border-default px-4 py-3">
              <Link
                href={`/admin/orders/${drawerId}`}
                className={adminSecondaryBtn}
              >
                {o.openFullRecord}
              </Link>
              <button
                type="button"
                onClick={() => setDrawerId(null)}
                className={adminCompactBtn}
              >
                {dict.common.closeDialog}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
