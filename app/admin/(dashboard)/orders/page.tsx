"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Download, Eye } from "lucide-react";
import { apiRequest } from "@/components/admin/api-client";
import {
  adminCompactBtn,
  AdminEmptyState,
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
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="font-mono font-medium text-fg-primary hover:text-accent"
                >
                  {order.reference}
                </Link>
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
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="hover:text-accent hover:underline"
                    >
                      {order.reference}
                    </Link>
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
    </div>
  );
}
