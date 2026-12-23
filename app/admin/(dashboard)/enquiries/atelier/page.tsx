"use client";

import { useCallback, useEffect, useState } from "react";
import { Compass, ExternalLink, Search } from "lucide-react";
import { adminFetch, ClientApiError } from "@/components/admin/api-client";
import {
  adminCompactBtn,
  adminDarkBtn,
  AdminEmptyState,
  adminFilterPillClass,
  adminInputClass,
  AdminModal,
  AdminPageHeader,
  adminSearchInputClass,
  adminSecondaryBtn,
  adminSelectClass,
  adminTextareaClass,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { translateStatus } from "@/lib/i18n";
import { useUiStore } from "@/store/ui";

interface AtelierRow {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string;
  furnitureType: string;
  dimensions: string;
  materials: string;
  finish: string;
  budget: string;
  description: string;
  contactPreference: string;
  referenceImages: string[];
  quotedAmount: number | null;
  status: string;
  internalNotes: string | null;
  createdAt: string;
}

const ATELIER_STATUSES = [
  "new",
  "reviewing",
  "quotation_prepared",
  "awaiting_customer",
  "accepted",
  "completed",
  "archived",
] as const;

export default function AdminAtelierEnquiriesPage() {
  const { dict, formatRwf, formatDate } = useI18n();
  const a = dict.admin.atelier;
  const pushToast = useUiStore((s) => s.pushToast);
  const [items, setItems] = useState<AtelierRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<AtelierRow | null>(null);
  const [nextStatus, setNextStatus] = useState("reviewing");
  const [quotedAmount, setQuotedAmount] = useState<string>("");
  const [internalNotes, setInternalNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (query.trim()) qs.set("q", query.trim());
      const res = await adminFetch<{ items: AtelierRow[] }>(
        `/api/admin/enquiries/atelier?${qs.toString()}`,
      );
      setItems(res.items);
    } catch (err) {
      pushToast({
        title: a.toastLoadError,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, query, pushToast, a.toastLoadError, dict.checkout.toastErrorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  const openBrief = (row: AtelierRow) => {
    setSelected(row);
    setNextStatus(row.status);
    setQuotedAmount(row.quotedAmount ? String(row.quotedAmount) : "");
    setInternalNotes(row.internalNotes ?? "");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await adminFetch("/api/admin/enquiries/atelier", {
        method: "PATCH",
        body: JSON.stringify({
          id: selected.id,
          status: nextStatus,
          quotedAmount: quotedAmount ? Number(quotedAmount) : null,
          internalNotes: internalNotes || null,
        }),
      });
      pushToast({
        title: a.toastUpdated,
        description: selected.reference,
        variant: "success",
      });
      setSelected(null);
      await load();
    } catch (err) {
      pushToast({
        title: dict.admin.productEditor.toastSaveFailed,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminPageHeader eyebrow={a.eyebrow} title={a.title} description={a.desc} />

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
            placeholder={a.searchPlaceholder}
            className={adminSearchInputClass}
          />
        </div>
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={a.title}
        >
          {["all", ...ATELIER_STATUSES].map((st) => (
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

      <>
      <ul className="border border-border-default bg-bg-card sm:hidden">
        {loading ? (
          <li className="px-4 py-10 text-center text-[12px] text-fg-muted">
            {dict.common.loading}
          </li>
        ) : !items.length ? (
          <li className="p-4">
            <AdminEmptyState title={a.emptyTitle} description={a.emptyDesc} />
          </li>
        ) : (
          items.map((row) => (
            <li
              key={row.id}
              className="border-b border-border-default px-4 py-3.5 last:border-b-0"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[12px] text-accent">
                  {row.reference}
                </span>
                <StatusBadge status={row.status} />
              </div>
              <p className="mt-1 text-[13px] font-medium text-fg-primary">
                {row.name}
              </p>
              <p className="truncate text-[12px] text-fg-muted">
                {row.email} · {row.phone}
              </p>
              <p className="mt-1.5 text-[12px] text-fg-primary">
                {row.furnitureType}
              </p>
              <p className="text-[12px] text-fg-muted">
                {row.materials} · {row.finish} · {row.dimensions}
              </p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-[12px] text-fg-muted">
                  {row.budget}
                  {row.quotedAmount ? (
                    <span className="ml-2 font-mono font-medium text-fg-primary">
                      {formatRwf(row.quotedAmount)}
                    </span>
                  ) : null}
                </span>
                <button
                  type="button"
                  onClick={() => openBrief(row)}
                  className={adminCompactBtn}
                >
                  <Compass size={11} aria-hidden="true" />{" "}
                  {dict.admin.orders.manage}
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
      <div className="hidden overflow-x-auto border border-border-default bg-bg-card sm:block">
        <table className="w-full min-w-[720px] border-collapse text-left text-[12px]">
          <thead>
            <tr className="border-b border-border-default bg-bg-raised/60 text-[12px] text-fg-muted">
              <th className="px-4 py-3">{dict.admin.dashboard.colReference}</th>
              <th className="px-4 py-3">{dict.admin.dashboard.colClient}</th>
              <th className="px-4 py-3">{a.colBrief}</th>
              <th className="px-4 py-3">{a.colBudgetQuote}</th>
              <th className="px-4 py-3">{dict.common.status}</th>
              <th className="px-4 py-3 text-right">{a.colReview}</th>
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
                  <AdminEmptyState title={a.emptyTitle} description={a.emptyDesc} />
                </td>
              </tr>
            ) : (
              items.map((row) => (
                <tr key={row.id} className="hover:bg-bg-hover/65">
                  <td className="px-4 py-3 font-mono text-[11.5px] text-accent">
                    {row.reference}
                    <span className="block font-sans text-[12px] text-fg-muted">
                      {formatDate(row.createdAt)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-fg-primary">{row.name}</p>
                    <p className="text-[12px] text-fg-muted">
                      {row.email} · {row.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-fg-primary">
                      {row.furnitureType}
                    </p>
                    <p className="text-[12px] text-fg-muted">
                      {row.materials} · {row.finish} · {row.dimensions}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-[11.5px]">
                    <p className="text-fg-muted">{row.budget}</p>
                    {row.quotedAmount ? (
                      <p className="font-mono font-medium text-fg-primary">
                        {formatRwf(row.quotedAmount)}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openBrief(row)}
                      className={adminCompactBtn}
                    >
                      <Compass size={11} aria-hidden="true" />{" "}
                      {dict.admin.orders.manage}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      </>

      <AdminModal
        open={Boolean(selected)}
        title={selected ? `${a.title} · ${selected.reference}` : a.title}
        subtitle={selected ? `${selected.name} · ${selected.furnitureType}` : ""}
        onClose={() => setSelected(null)}
        maxWidth="max-w-2xl"
      >
        {selected ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-3 border border-border-default bg-bg-raised/60 p-4 text-[12px] sm:grid-cols-2">
              <div>
                <p className="text-[12px] text-fg-muted">
                  {dict.forms.atelier.summarySize}
                </p>
                <p className="mt-0.5 text-fg-primary">{selected.dimensions}</p>
              </div>
              <div>
                <p className="text-[12px] text-fg-muted">
                  {dict.forms.atelier.summaryMaterial}
                </p>
                <p className="mt-0.5 text-fg-primary">
                  {selected.materials} · {selected.finish}
                </p>
              </div>
              <div>
                <p className="text-[12px] text-fg-muted">
                  {dict.forms.atelier.summaryBudget}
                </p>
                <p className="mt-0.5 text-fg-primary">{selected.budget}</p>
              </div>
              <div>
                <p className="text-[12px] text-fg-muted">
                  {dict.forms.atelier.summaryContact}
                </p>
                <p className="mt-0.5 text-fg-primary">
                  {selected.contactPreference} ({selected.phone})
                </p>
              </div>
            </div>

            <div>
              <p className="text-[12px] text-fg-muted">
                {a.clientBrief}
              </p>
              <p className="mt-1 whitespace-pre-wrap border border-border-default bg-bg-input p-3 text-[12.5px] leading-relaxed text-fg-primary">
                {selected.description}
              </p>
            </div>

            {selected.referenceImages.length > 0 ? (
              <div>
                <p className="text-[12px] text-fg-muted">
                  {dict.forms.atelier.refImages} (
                  {selected.referenceImages.length})
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selected.referenceImages.map((url, idx) => (
                    <a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className={adminCompactBtn}
                    >
                      #{idx + 1}{" "}
                      <ExternalLink size={11} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-[12px] text-fg-muted">
                  {a.workflowStage}
                </span>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className={`mt-1 ${adminSelectClass}`}
                >
                  {ATELIER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {translateStatus(dict, st)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[12px] text-fg-muted">
                  {a.quotationRwf}
                </span>
                <input
                  type="number"
                  min={0}
                  value={quotedAmount}
                  onChange={(e) => setQuotedAmount(e.target.value)}
                  placeholder="2450000"
                  className={`mt-1 ${adminInputClass}`}
                />
              </label>
            </div>

            <label className="block">
              <span className="text-[12px] text-fg-muted">
                {a.designerNotes}
              </span>
              <textarea
                rows={3}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                className={`mt-1 ${adminTextareaClass}`}
              />
            </label>

            <div className="flex justify-end gap-2 border-t border-border-default pt-4">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className={adminSecondaryBtn}
              >
                {dict.common.close}
              </button>
              <button type="submit" disabled={saving} className={adminDarkBtn}>
                {saving ? dict.common.saving : a.saveCommission}
              </button>
            </div>
          </form>
        ) : null}
      </AdminModal>
    </div>
  );
}
