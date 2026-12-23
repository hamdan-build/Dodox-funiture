"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Mail, Search } from "lucide-react";
import { adminFetch, ClientApiError } from "@/components/admin/api-client";
import {
  adminDarkBtn,
  AdminEmptyState,
  adminFilterPillClass,
  AdminPageHeader,
  adminSearchInputClass,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { translateStatus } from "@/lib/i18n";
import { useUiStore } from "@/store/ui";

interface SubscriberRow {
  id: string;
  email: string;
  status: string;
  consentSource: string;
  consentedAt: string;
  unsubscribedAt: string | null;
}

export default function AdminNewsletterPage() {
  const { dict, formatDateTime } = useI18n();
  const nl = dict.admin.newsletter;
  const pushToast = useUiStore((s) => s.pushToast);
  const [items, setItems] = useState<SubscriberRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (query.trim()) qs.set("q", query.trim());
      const res = await adminFetch<{ items: SubscriberRow[] }>(
        `/api/admin/newsletter?${qs.toString()}`,
      );
      setItems(res.items);
    } catch (err) {
      pushToast({
        title: nl.toastLoadError,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, query, pushToast, nl.toastLoadError, dict.checkout.toastErrorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <AdminPageHeader
        eyebrow={nl.eyebrow}
        title={nl.title}
        description={nl.desc}
        actions={
          <a href="/api/admin/newsletter?export=csv" className={adminDarkBtn}>
            <Download size={13} aria-hidden="true" /> {dict.common.exportCsv}
          </a>
        }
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
            placeholder={nl.searchPlaceholder}
            className={adminSearchInputClass}
          />
        </div>
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={nl.title}
        >
          {["all", "active", "unsubscribed"].map((st) => (
            <button
              key={st}
              type="button"
              aria-pressed={statusFilter === st}
              onClick={() => setStatusFilter(st)}
              className={adminFilterPillClass(statusFilter === st)}
            >
              {st === "all" ? dict.common.all : translateStatus(dict, st)}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto border border-border-default bg-bg-card">
        <table className="w-full min-w-[720px] border-collapse text-left text-[12px]">
          <thead>
            <tr className="border-b border-border-default bg-bg-raised/60 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
              <th className="px-4 py-3">{nl.colEmail}</th>
              <th className="px-4 py-3">{nl.colSource}</th>
              <th className="px-4 py-3">{nl.colConsented}</th>
              <th className="px-4 py-3">{dict.common.status}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {loading ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-10 text-center text-fg-muted"
                >
                  {dict.common.loading}
                </td>
              </tr>
            ) : !items.length ? (
              <tr>
                <td colSpan={4} className="p-4">
                  <AdminEmptyState title={nl.emptyTitle} description={nl.emptyDesc} />
                </td>
              </tr>
            ) : (
              items.map((s) => (
                <tr key={s.id} className="hover:bg-bg-hover/65">
                  <td className="px-4 py-3 font-medium text-fg-primary">
                    <span className="inline-flex items-center gap-2">
                      <Mail
                        size={13}
                        className="text-accent"
                        aria-hidden="true"
                      />{" "}
                      {s.email}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[11px] uppercase tracking-[0.12em] text-fg-muted">
                    {s.consentSource}
                  </td>
                  <td className="px-4 py-3 text-[11.5px] text-fg-muted">
                    {formatDateTime(s.consentedAt)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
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
