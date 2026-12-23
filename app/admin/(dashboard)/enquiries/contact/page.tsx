"use client";

import { useCallback, useEffect, useState } from "react";
import { Mail, MessageSquare, Search } from "lucide-react";
import { adminFetch, ClientApiError } from "@/components/admin/api-client";
import {
  adminCompactBtn,
  adminDarkBtn,
  AdminEmptyState,
  adminFilterPillClass,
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

interface ContactRow {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  status: string;
  internalNotes: string | null;
  createdAt: string;
}

export default function AdminContactMessagesPage() {
  const { dict, formatDate } = useI18n();
  const cm = dict.admin.contactMessages;
  const pushToast = useUiStore((s) => s.pushToast);
  const [items, setItems] = useState<ContactRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<ContactRow | null>(null);
  const [nextStatus, setNextStatus] = useState("replied");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (query.trim()) qs.set("q", query.trim());
      const res = await adminFetch<{ items: ContactRow[] }>(
        `/api/admin/enquiries/contact?${qs.toString()}`,
      );
      setItems(res.items);
    } catch (err) {
      pushToast({
        title: cm.toastLoadError,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, query, pushToast, cm.toastLoadError, dict.checkout.toastErrorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  const openMessage = (row: ContactRow) => {
    setSelected(row);
    setNextStatus(row.status === "new" ? "open" : row.status);
    setNotes(row.internalNotes ?? "");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await adminFetch("/api/admin/enquiries/contact", {
        method: "PATCH",
        body: JSON.stringify({
          id: selected.id,
          status: nextStatus,
          isRead: true,
          internalNotes: notes || null,
        }),
      });
      pushToast({
        title: cm.toastUpdated,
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
      <AdminPageHeader
        eyebrow={cm.eyebrow}
        title={cm.title}
        description={cm.desc}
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
            placeholder={cm.searchPlaceholder}
            className={adminSearchInputClass}
          />
        </div>
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={cm.title}
        >
          {["all", "new", "open", "replied", "archived"].map((st) => (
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
              <th className="px-4 py-3">{dict.admin.dashboard.colReference}</th>
              <th className="px-4 py-3">{cm.colSender}</th>
              <th className="px-4 py-3">{cm.colSubjectExcerpt}</th>
              <th className="px-4 py-3">{dict.common.status}</th>
              <th className="px-4 py-3 text-right">{dict.common.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {loading ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-fg-muted"
                >
                  {dict.common.loading}
                </td>
              </tr>
            ) : !items.length ? (
              <tr>
                <td colSpan={5} className="p-4">
                  <AdminEmptyState
                    title={cm.emptyTitle}
                    description={cm.emptyDesc}
                  />
                </td>
              </tr>
            ) : (
              items.map((row) => (
                <tr
                  key={row.id}
                  className={`hover:bg-bg-hover/65 ${!row.isRead ? "bg-bg-selected/60" : ""}`}
                >
                  <td className="px-4 py-3 font-mono text-[11px] text-accent">
                    {row.reference}
                    <span className="block font-sans text-[11px] text-fg-muted">
                      {formatDate(row.createdAt)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-fg-primary">{row.name}</p>
                    <p className="text-[11px] text-fg-muted">{row.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-fg-primary">{row.subject}</p>
                    <p className="line-clamp-1 max-w-md text-[11.5px] text-fg-muted">
                      {row.message}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openMessage(row)}
                      className={adminCompactBtn}
                    >
                      <MessageSquare size={11} aria-hidden="true" />{" "}
                      {dict.common.view}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminModal
        open={Boolean(selected)}
        title={selected ? selected.subject : cm.title}
        subtitle={selected ? `${selected.name} (${selected.email})` : ""}
        onClose={() => setSelected(null)}
      >
        {selected ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="whitespace-pre-wrap border border-border-default bg-bg-input p-4 text-[12.5px] leading-relaxed text-fg-primary">
              {selected.message}
            </div>

            <div className="flex items-center justify-between border border-border-default bg-bg-raised/60 px-3.5 py-2.5 text-[11.5px]">
              <span className="text-fg-secondary">
                Tel: <strong>{selected.phone || "—"}</strong>
              </span>
              <a
                href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)} (${selected.reference})`}
                className="inline-flex items-center gap-1.5 text-accent hover:underline"
              >
                <Mail size={13} aria-hidden="true" /> {cm.replyViaEmail}
              </a>
            </div>

            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.common.status}
              </span>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className={`mt-1 ${adminSelectClass}`}
              >
                <option value="new">{translateStatus(dict, "new")}</option>
                <option value="open">{translateStatus(dict, "open")}</option>
                <option value="replied">
                  {translateStatus(dict, "replied")}
                </option>
                <option value="archived">
                  {translateStatus(dict, "archived")}
                </option>
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {cm.resolutionNotes}
              </span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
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
                {cm.saveUpdate}
              </button>
            </div>
          </form>
        ) : null}
      </AdminModal>
    </div>
  );
}
