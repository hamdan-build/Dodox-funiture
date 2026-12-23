"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Search, Users } from "lucide-react";
import { adminFetch, ClientApiError } from "@/components/admin/api-client";
import {
  adminCompactBtn,
  AdminEmptyState,
  adminFilterPillClass,
  AdminPageHeader,
  adminSearchInputClass,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { useUiStore } from "@/store/ui";

interface CustomerRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  city: string | null;
  district: string | null;
  orderCount: number;
  confirmedOrderCount: number;
  totalRequestedAmount: number;
  confirmedSpendAmount: number;
  lastOrderAt: string | null;
  acceptsMarketing: boolean;
  isActive: boolean;
}

export default function AdminCustomersPage() {
  const { dict, f, formatRwf } = useI18n();
  const c = dict.admin.customers;
  const pushToast = useUiStore((s) => s.pushToast);
  const [items, setItems] = useState<CustomerRow[]>([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (query.trim()) qs.set("q", query.trim());
      if (filter !== "all") qs.set("filter", filter);
      const res = await adminFetch<{ items: CustomerRow[]; total: number }>(
        `/api/admin/customers?${qs.toString()}`,
      );
      setItems(res.items);
      setTotal(res.total);
    } catch (err) {
      pushToast({
        title: c.toastLoadError,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [query, filter, pushToast, c.toastLoadError, dict.checkout.toastErrorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <AdminPageHeader
        eyebrow={c.eyebrow}
        title={c.title}
        description={f(c.desc, { total })}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={c.searchPlaceholder}
            className={adminSearchInputClass}
          />
        </div>
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={c.title}
        >
          {[
            ["all", c.filterAll],
            ["vip", c.filterVip],
            ["marketing", c.filterMarketing],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-pressed={filter === k}
              onClick={() => setFilter(k)}
              className={adminFilterPillClass(filter === k)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto border border-border-default bg-bg-card">
        <table className="w-full min-w-[720px] border-collapse text-left text-[12px]">
          <thead>
            <tr className="border-b border-border-default bg-bg-raised/60 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
              <th className="px-4 py-3">{dict.admin.dashboard.colClient}</th>
              <th className="px-4 py-3">{dict.admin.inventory.colLocation}</th>
              <th className="px-4 py-3 text-right">{c.colRequests}</th>
              <th className="px-4 py-3 text-right">{c.colConfirmedSpend}</th>
              <th className="px-4 py-3">{c.colMarketing}</th>
              <th className="px-4 py-3 text-right">{c.colProfile}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-fg-muted"
                >
                  {dict.common.loading}
                </td>
              </tr>
            ) : !items.length ? (
              <tr>
                <td colSpan={6} className="p-4">
                  <AdminEmptyState title={c.emptyTitle} description={c.emptyDesc} />
                </td>
              </tr>
            ) : (
              items.map((row) => (
                <tr key={row.id} className="hover:bg-bg-hover/65">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center bg-bg-raised text-[11px] font-medium text-fg-primary">
                        <Users size={13} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-medium text-fg-primary">
                          {row.firstName} {row.lastName}
                        </p>
                        <p className="text-[11px] text-fg-muted">
                          {row.email} · {row.phone}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[11.5px] text-fg-muted">
                    {[row.district, row.city].filter(Boolean).join(", ") || "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-fg-primary">
                    {row.confirmedOrderCount} / {row.orderCount}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-fg-primary">
                    {formatRwf(row.confirmedSpendAmount)}
                    {row.totalRequestedAmount > row.confirmedSpendAmount ? (
                      <span className="block text-[11px] text-fg-muted">
                        ({formatRwf(row.totalRequestedAmount)})
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      status={row.acceptsMarketing ? "active" : "inactive"}
                      label={
                        row.acceptsMarketing ? c.subscribed : c.transactional
                      }
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/customers/${row.id}`}
                      className={adminCompactBtn}
                    >
                      {c.openBtn} <ArrowRight size={11} aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
