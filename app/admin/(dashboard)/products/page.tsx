"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Archive, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { adminFetch } from "@/components/admin/api-client";
import {
  adminDangerIconBtn,
  adminDarkBtn,
  adminFilterPillClass,
  AdminEmptyState,
  adminIconBtn,
  adminInputClass,
  AdminPageHeader,
  adminSelectClass,
  ConfirmDialog,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import {
  translateAvailability,
  translateRoomShortName,
  translateStatus,
} from "@/lib/i18n";
import { useUiStore } from "@/store/ui";
import type { Product } from "@/types";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
}

export default function AdminProductsPage() {
  const { dict, f, formatRwf } = useI18n();
  const p = dict.admin.products;
  const pushToast = useUiStore((s) => s.pushToast);
  const addToast = useCallback(
    (t: { title: string; description?: string; tone?: "error" | "success" }) =>
      pushToast({
        title: t.title,
        description: t.description,
        variant: t.tone === "error" ? "error" : "success",
      }),
    [pushToast],
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [query, setQuery] = useState("");
  // Real totals per publish state for the status chips (unfiltered snapshot).
  const [statusCounts, setStatusCounts] = useState<Record<string, number> | null>(
    null,
  );

  const [confirmTarget, setConfirmTarget] = useState<{
    product: Product;
    mode: "archive" | "delete";
  } | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (categoryFilter !== "all") qs.set("category", categoryFilter);
      if (availabilityFilter !== "all")
        qs.set("availability", availabilityFilter);
      if (query.trim()) qs.set("q", query.trim());

      const res = await adminFetch<{
        products: Product[];
        categories: CategoryRow[];
      }>(`/api/admin/products?${qs.toString()}`);
      setProducts(res.products);
      setCategories(res.categories);
    } catch (err) {
      addToast({
        title: p.toastLoadError,
        description: err instanceof Error ? err.message : undefined,
        tone: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [
    statusFilter,
    categoryFilter,
    availabilityFilter,
    query,
    addToast,
    p.toastLoadError,
  ]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleQuickStatus = async (
    product: Product,
    nextStatus: "draft" | "published" | "archived",
  ) => {
    try {
      await adminFetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        body: JSON.stringify({ quickStatusOnly: true, status: nextStatus }),
      });
      addToast({
        title: f(p.toastStatusUpdated, {
          name: product.name,
          status: translateStatus(dict, nextStatus),
        }),
      });
      await loadData();
    } catch (err) {
      addToast({
        title: p.toastStatusFailed,
        description: err instanceof Error ? err.message : undefined,
        tone: "error",
      });
    }
  };

  const executeConfirm = async () => {
    if (!confirmTarget) return;
    setBusyAction(true);
    try {
      const res = await adminFetch<{ action: string; name: string }>(
        `/api/admin/products/${confirmTarget.product.id}?mode=${confirmTarget.mode}`,
        { method: "DELETE" },
      );
      addToast({
        title:
          res.action === "deleted"
            ? f(p.toastDeleted, { name: res.name })
            : f(p.toastArchived, { name: res.name }),
      });
      setConfirmTarget(null);
      await loadData();
    } catch (err) {
      addToast({
        title: p.toastOpFailed,
        description: err instanceof Error ? err.message : undefined,
        tone: "error",
      });
    } finally {
      setBusyAction(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await adminFetch<{ products: Product[] }>(
          "/api/admin/products",
        );
        if (cancelled) return;
        const next: Record<string, number> = { all: res.products.length };
        for (const state of ["published", "draft", "archived"]) next[state] = 0;
        for (const product of res.products) {
          const state = product.status ?? "published";
          next[state] = (next[state] ?? 0) + 1;
        }
        setStatusCounts(next);
      } catch {
        setStatusCounts(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow={p.eyebrow}
        title={p.title}
        description={p.desc}
        actions={
          <Link href="/admin/products/new" className={adminDarkBtn}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {p.addPiece}
          </Link>
        }
      />

      {/* Publish-state chips with real counts (reference list filter). */}
      <div
        role="tablist"
        aria-label={p.allPublishStates}
        className="flex flex-wrap items-center gap-1.5"
      >
        {(["all", "published", "draft", "archived"] as const).map((tab) => {
          const active = statusFilter === tab;
          const count = statusCounts?.[tab];
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(tab)}
              className={adminFilterPillClass(active)}
            >
              {tab === "all" ? p.allPublishStates : translateStatus(dict, tab)}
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

      {/* Filter Bar */}
      <div className="grid gap-3 border border-border-default bg-bg-card p-4 sm:grid-cols-2 lg:grid-cols-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={p.searchPlaceholder}
          className={adminInputClass}
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={adminSelectClass}
        >
          <option value="all">{p.allCategories}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {translateRoomShortName(dict, c.slug, c.name)}
            </option>
          ))}
        </select>
        <select
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
          className={adminSelectClass}
        >
          <option value="all">{p.allAvailability}</option>
          <option value="in-stock">
            {translateAvailability(dict, "in-stock")}
          </option>
          <option value="made-to-order">
            {translateAvailability(dict, "made-to-order")}
          </option>
          <option value="pre-order">
            {translateAvailability(dict, "pre-order")}
          </option>
          <option value="out-of-stock">
            {translateAvailability(dict, "out-of-stock")}
          </option>
        </select>
      </div>

      {loading ? (
        <div className="h-72 animate-pulse border border-border-default bg-bg-card" />
      ) : products.length === 0 ? (
        <AdminEmptyState
          title={p.emptyTitle}
          description={p.emptyDesc}
          action={
            <Link href="/admin/products/new" className={adminDarkBtn}>
              {p.addFirstPiece}
            </Link>
          }
        />
      ) : (
        <>
        <ul className="border border-border-default bg-bg-card sm:hidden">
          {products.map((product) => (
            <li
              key={product.id}
              className="border-b border-border-default px-4 py-3.5 last:border-b-0"
            >
              <div className="flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.images[0]?.src}
                  alt={product.name}
                  className="h-14 w-14 shrink-0 border border-border-default object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="font-medium text-fg-primary hover:text-accent"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-0.5 font-mono text-[12px] text-fg-muted">
                    {product.sku}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <StatusBadge status={product.availability} />
                    <span className="font-medium tabular-nums text-fg-primary">
                      {formatRwf(product.price)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <select
                  value={product.status ?? "published"}
                  onChange={(e) =>
                    toggleQuickStatus(
                      product,
                      e.target.value as "draft" | "published" | "archived",
                    )
                  }
                  aria-label={`${dict.common.status}: ${product.name}`}
                  className="border border-border-input bg-bg-input px-2 py-1.5 text-[12px] text-fg-primary transition-colors hover:border-border-strong focus:border-border-focus focus:outline-none"
                >
                  <option value="published">
                    {translateStatus(dict, "published")}
                  </option>
                  <option value="draft">
                    {translateStatus(dict, "draft")}
                  </option>
                  <option value="archived">
                    {translateStatus(dict, "archived")}
                  </option>
                </select>
                <div className="flex items-center gap-1.5">
                  {product.status === "published" && (
                    <Link
                      href={`/shop/${product.slug}`}
                      target="_blank"
                      title={p.viewOnStorefront}
                      aria-label={`${p.viewOnStorefront}: ${product.name}`}
                      className={adminIconBtn}
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                  <Link
                    href={`/admin/products/${product.id}`}
                    title={p.editPiece}
                    aria-label={`${p.editPiece}: ${product.name}`}
                    className={adminIconBtn}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmTarget({ product, mode: "archive" })
                    }
                    title={p.archivePiece}
                    aria-label={`${p.archivePiece}: ${product.name}`}
                    className={adminIconBtn}
                  >
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto border border-border-default bg-bg-card sm:block">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="border-b border-border-default bg-bg-raised/60 text-[12px] text-fg-muted">
              <tr>
                <th className="px-4 py-3">{p.colPiece}</th>
                <th className="px-4 py-3">{p.colSku}</th>
                <th className="px-4 py-3">{p.colPrice}</th>
                <th className="px-4 py-3">{p.colAvailability}</th>
                <th className="px-4 py-3">{dict.common.status}</th>
                <th className="px-4 py-3 text-right">{dict.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="transition-colors hover:bg-bg-hover/65"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.images[0]?.src}
                        alt={product.name}
                        className="h-12 w-14 shrink-0 border border-border-default object-cover"
                      />
                      <div>
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="font-medium text-fg-primary transition-colors hover:text-accent hover:underline"
                        >
                          {product.name}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-fg-muted">
                          {product.featured && (
                            <span className="border border-accent/35 bg-bg-raised px-1.5 py-0.5 text-[12px] text-fg-primary">
                              {p.featuredBadge}
                            </span>
                          )}
                          {product.collection && (
                            <span>{product.collection}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-mono text-fg-primary">{product.sku}</p>
                    <p className="capitalize text-fg-muted">
                      {translateRoomShortName(
                        dict,
                        product.category,
                        product.category.replace(/-/g, " "),
                      )}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-fg-primary">
                      {formatRwf(product.price)}
                    </p>
                    {product.compareAtPrice && (
                      <p className="text-[12px] text-fg-muted line-through">
                        {formatRwf(product.compareAtPrice)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={product.availability} />
                    <p className="mt-1 text-[12px] text-fg-muted">
                      {f(p.availStockSummary, {
                        stock: product.stockQuantity ?? 0,
                        groups: product.variants.length,
                      })}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={product.status ?? "published"}
                      onChange={(e) =>
                        toggleQuickStatus(
                          product,
                          e.target.value as "draft" | "published" | "archived",
                        )
                      }
                      aria-label={`${dict.common.status}: ${product.name}`}
                      className="border border-border-input bg-bg-input px-2 py-1 text-[12px] text-fg-primary transition-colors hover:border-border-strong focus:border-border-focus focus:outline-none"
                    >
                      <option value="published">
                        {translateStatus(dict, "published")}
                      </option>
                      <option value="draft">
                        {translateStatus(dict, "draft")}
                      </option>
                      <option value="archived">
                        {translateStatus(dict, "archived")}
                      </option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {product.status === "published" && (
                        <Link
                          href={`/shop/${product.slug}`}
                          target="_blank"
                          title={p.viewOnStorefront}
                          aria-label={`${p.viewOnStorefront}: ${product.name}`}
                          className={adminIconBtn}
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                      <Link
                        href={`/admin/products/${product.id}`}
                        title={p.editPiece}
                        aria-label={`${p.editPiece}: ${product.name}`}
                        className={adminIconBtn}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmTarget({ product, mode: "archive" })
                        }
                        title={p.archivePiece}
                        aria-label={`${p.archivePiece}: ${product.name}`}
                        className={adminIconBtn}
                      >
                        <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmTarget({ product, mode: "delete" })
                        }
                        title={p.deletePiece}
                        aria-label={`${p.deletePiece}: ${product.name}`}
                        className={adminDangerIconBtn}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={
          confirmTarget?.mode === "delete" ? p.deleteTitle : p.archiveTitle
        }
        description={
          confirmTarget
            ? confirmTarget.mode === "delete"
              ? f(p.deleteDesc, { name: confirmTarget.product.name })
              : f(p.archiveDesc, { name: confirmTarget.product.name })
            : ""
        }
        confirmLabel={
          confirmTarget?.mode === "delete"
            ? p.deleteArchiveBtn
            : dict.common.archive
        }
        destructive={confirmTarget?.mode === "delete"}
        loading={busyAction}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={executeConfirm}
      />
    </div>
  );
}
