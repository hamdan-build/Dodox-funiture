"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Truck,
} from "lucide-react";
import { adminFetch, ClientApiError } from "@/components/admin/api-client";
import {
  adminCompactBtn,
  adminCompactDarkBtn,
  adminDarkBtn,
  AdminEmptyState,
  adminFilterPillClass,
  adminInputClass,
  AdminModal,
  AdminPageHeader,
  adminSearchInputClass,
  adminSecondaryBtn,
  adminSelectClass,
  adminTabClass,
  MetricCard,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { useUiStore } from "@/store/ui";

interface InventoryRow {
  id: string;
  productId: string;
  sku: string;
  quantityOnHand: number;
  quantityReserved: number;
  available: number;
  lowStockThreshold: number;
  allowBackorder: boolean;
  warehouseLocation: string;
  updatedAt: string;
  productName: string;
  productSlug: string;
  productAvailability: string;
  productPrice: number;
  stockHealth:
    | "healthy"
    | "low_stock"
    | "out_of_stock"
    | "made_to_order"
    | "untracked";
}

interface MovementRow {
  id: string;
  movementType: string;
  quantityDelta: number;
  previousOnHand: number;
  newOnHand: number;
  previousReserved: number;
  newReserved: number;
  referenceType: string | null;
  referenceId: string | null;
  reason: string;
  createdAt: string;
  productName: string;
  sku: string;
  actorEmail: string | null;
}

interface SupplierRow {
  id: string;
  name: string;
  code: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  country: string;
  materialsSupplied: string | null;
  isActive: boolean;
}

interface PurchaseOrderRow {
  id: string;
  poNumber: string;
  supplierName: string;
  status: string;
  totalAmount: number;
  expectedAt: string | null;
  receivedAt: string | null;
  createdAt: string;
  items: {
    inventoryId: string;
    sku: string;
    productName: string;
    quantity: number;
    unitCost: number;
  }[];
}

interface InventoryPayload {
  summary: {
    totalSkus: number;
    lowStockCount: number;
    outOfStockCount: number;
    totalOnHand: number;
    totalReserved: number;
  };
  items: InventoryRow[];
  movements: MovementRow[];
  suppliers: SupplierRow[];
  purchaseOrders: PurchaseOrderRow[];
}

export default function AdminInventoryPage() {
  const { dict, f, formatRwf, formatDateTime } = useI18n();
  const inv = dict.admin.inventory;
  const pushToast = useUiStore((s) => s.pushToast);
  const [data, setData] = useState<InventoryPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"stock" | "movements" | "suppliers" | "po">(
    "stock",
  );
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  // Adjust modal state
  const [selectedSku, setSelectedSku] = useState<InventoryRow | null>(null);
  const [delta, setDelta] = useState(0);
  const [adjType, setAdjType] = useState<
    | "restock"
    | "audit_correction"
    | "showroom_transfer"
    | "damage_writeoff"
    | "settings_only"
  >("restock");
  const [reason, setReason] = useState("");
  const [threshold, setThreshold] = useState(2);
  const [allowBackorder, setAllowBackorder] = useState(true);
  const [location, setLocation] = useState("");
  const [saving, setSaving] = useState(false);

  // Supplier modal
  const [supplierModal, setSupplierModal] = useState(false);
  const [supName, setSupName] = useState("");
  const [supContact, setSupContact] = useState("");
  const [supPhone, setSupPhone] = useState("");
  const [supCity, setSupCity] = useState("Kigali");
  const [supMaterials, setSupMaterials] = useState("");

  // PO modal
  const [poModal, setPoModal] = useState(false);
  const [poSupplierId, setPoSupplierId] = useState("");
  const [poInventoryId, setPoInventoryId] = useState("");
  const [poQty, setPoQty] = useState(4);
  const [poCost, setPoCost] = useState(350000);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (query.trim()) qs.set("q", query.trim());
      if (filter !== "all") qs.set("filter", filter);
      const res = await adminFetch<InventoryPayload>(
        `/api/admin/inventory?${qs.toString()}`,
      );
      setData(res);
    } catch (err) {
      pushToast({
        title: inv.toastLoadError,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [query, filter, pushToast, inv.toastLoadError, dict.checkout.toastErrorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  const openAdjust = (row: InventoryRow) => {
    setSelectedSku(row);
    setDelta(0);
    setAdjType("restock");
    setReason("");
    setThreshold(row.lowStockThreshold);
    setAllowBackorder(row.allowBackorder);
    setLocation(row.warehouseLocation);
  };

  const handleSaveAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSku) return;
    setSaving(true);
    try {
      await adminFetch("/api/admin/inventory", {
        method: "POST",
        body: JSON.stringify({
          action: "adjust_stock",
          inventoryId: selectedSku.id,
          quantityChange: delta,
          adjustmentType: delta === 0 ? "settings_only" : adjType,
          reason: reason.trim() || "Threshold / warehouse update",
          lowStockThreshold: threshold,
          allowBackorder,
          warehouseLocation: location,
        }),
      });
      pushToast({
        title: inv.toastUpdated,
        description: `SKU ${selectedSku.sku}`,
        variant: "success",
      });
      setSelectedSku(null);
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

  const handleSaveSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch("/api/admin/inventory", {
        method: "POST",
        body: JSON.stringify({
          action: "upsert_supplier",
          name: supName,
          contactName: supContact || null,
          phone: supPhone || null,
          city: supCity || null,
          materialsSupplied: supMaterials || null,
        }),
      });
      pushToast({
        title: inv.toastSupplierSaved,
        description: supName,
        variant: "success",
      });
      setSupplierModal(false);
      setSupName("");
      setSupContact("");
      setSupPhone("");
      setSupMaterials("");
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

  const handleCreatePo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!poSupplierId || !poInventoryId) return;
    setSaving(true);
    try {
      const res = await adminFetch<{ poNumber: string }>("/api/admin/inventory", {
        method: "POST",
        body: JSON.stringify({
          action: "create_purchase_order",
          supplierId: poSupplierId,
          items: [
            {
              inventoryId: poInventoryId,
              quantity: poQty,
              unitCost: poCost,
            },
          ],
        }),
      });
      pushToast({
        title: inv.toastPoIssued,
        description: res.poNumber,
        variant: "success",
      });
      setPoModal(false);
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

  const handleReceivePo = async (poId: string, poNumber: string) => {
    try {
      await adminFetch("/api/admin/inventory", {
        method: "POST",
        body: JSON.stringify({
          action: "receive_purchase_order",
          purchaseOrderId: poId,
        }),
      });
      pushToast({
        title: `${poNumber} — ${inv.toastPoReceived}`,
        variant: "success",
      });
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
    }
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow={inv.eyebrow}
        title={inv.title}
        description={inv.desc}
        actions={
          <>
            <button
              type="button"
              onClick={() => setSupplierModal(true)}
              className={adminSecondaryBtn}
            >
              <Plus size={13} aria-hidden="true" /> {inv.newSupplier}
            </button>
            <button
              type="button"
              onClick={() => {
                setPoSupplierId(data?.suppliers[0]?.id ?? "");
                setPoInventoryId(data?.items[0]?.id ?? "");
                setPoModal(true);
              }}
              className={adminDarkBtn}
            >
              <ClipboardList size={13} aria-hidden="true" /> {inv.newPo}
            </button>
          </>
        }
      />

      {data ? (
        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label={inv.kpiSkus}
            value={data.summary.totalSkus}
            subtext={inv.kpiSkusSub}
            icon={<Boxes size={16} aria-hidden="true" />}
          />
          <MetricCard
            label={inv.kpiOnHand}
            value={data.summary.totalOnHand}
            subtext={inv.kpiOnHandSub}
            accent="forest"
          />
          <MetricCard
            label={inv.kpiReserved}
            value={data.summary.totalReserved}
            subtext={inv.kpiReservedSub}
            accent="bronze"
          />
          <MetricCard
            label={inv.kpiLowOut}
            value={`${data.summary.lowStockCount} / ${data.summary.outOfStockCount}`}
            subtext={inv.kpiLowOutSub}
            icon={<AlertTriangle size={16} aria-hidden="true" />}
            accent={
              data.summary.lowStockCount + data.summary.outOfStockCount > 0
                ? "warning"
                : "default"
            }
          />
        </div>
      ) : null}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border-default pb-3">
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label={inv.title}
        >
          {(
            [
              ["stock", f(inv.tabStock, { count: data?.items.length ?? 0 })],
              [
                "movements",
                f(inv.tabMovements, { count: data?.movements.length ?? 0 }),
              ],
              [
                "suppliers",
                f(inv.tabSuppliers, { count: data?.suppliers.length ?? 0 }),
              ],
              [
                "po",
                f(inv.tabPo, { count: data?.purchaseOrders.length ?? 0 }),
              ],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={adminTabClass(tab === key)}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => void load()}
          className={adminFilterPillClass(false)}
        >
          <RefreshCw size={12} className="mr-1.5" aria-hidden="true" />{" "}
          {dict.common.refresh}
        </button>
      </div>

      {tab === "stock" ? (
        <>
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
                placeholder={inv.searchPlaceholder}
                className={adminSearchInputClass}
              />
            </div>
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label={inv.colHealth}
            >
              {[
                ["all", inv.filterAll],
                ["low", inv.filterLow],
                ["out", inv.filterZero],
                ["reserved", inv.filterReserved],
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
            <table className="w-full min-w-[880px] border-collapse text-left text-[12px]">
              <thead>
                <tr className="border-b border-border-default bg-bg-raised/60 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
                  <th className="px-4 py-3">{inv.colSkuPiece}</th>
                  <th className="px-4 py-3">{inv.colLocation}</th>
                  <th className="px-4 py-3 text-right">{inv.colOnHand}</th>
                  <th className="px-4 py-3 text-right">{inv.colReserved}</th>
                  <th className="px-4 py-3 text-right">{inv.colAvailable}</th>
                  <th className="px-4 py-3">{inv.colHealth}</th>
                  <th className="px-4 py-3 text-right">
                    {dict.common.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-fg-muted"
                    >
                      {dict.common.loading}
                    </td>
                  </tr>
                ) : !data?.items.length ? (
                  <tr>
                    <td colSpan={7} className="p-4">
                      <AdminEmptyState
                        title={dict.common.noResults}
                        description={inv.searchPlaceholder}
                      />
                    </td>
                  </tr>
                ) : (
                  data.items.map((row) => (
                    <tr key={row.id} className="hover:bg-bg-hover/65">
                      <td className="px-4 py-3">
                        <p className="font-mono text-[11px] text-accent">
                          {row.sku}
                        </p>
                        <Link
                          href={`/shop/${row.productSlug}`}
                          target="_blank"
                          className="font-medium text-fg-primary hover:text-accent"
                        >
                          {row.productName}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-[11.5px] text-fg-muted">
                        {row.warehouseLocation}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-fg-primary">
                        {row.quantityOnHand}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-accent">
                        {row.quantityReserved}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-fg-primary">
                        {row.available}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          status={
                            row.stockHealth === "out_of_stock"
                              ? "out-of-stock"
                              : row.stockHealth === "low_stock"
                                ? "under_review"
                                : row.stockHealth === "made_to_order"
                                  ? "made-to-order"
                                  : "in-stock"
                          }
                          label={
                            row.stockHealth === "out_of_stock"
                              ? row.allowBackorder
                                ? `0 · ${dict.catalog.availMadeToOrder}`
                                : dict.catalog.availOutOfStock
                              : row.stockHealth === "low_stock"
                                ? `${inv.filterLow} (≤${row.lowStockThreshold})`
                                : row.stockHealth === "made_to_order"
                                  ? dict.catalog.availMadeToOrder
                                  : inv.healthy
                          }
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openAdjust(row)}
                          className={adminCompactBtn}
                        >
                          <SlidersHorizontal size={11} aria-hidden="true" />{" "}
                          {inv.adjustBtn}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      {tab === "movements" ? (
        <div className="overflow-x-auto border border-border-default bg-bg-card">
          <table className="w-full min-w-[880px] border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-border-default bg-bg-raised/60 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
                <th className="px-4 py-3">{inv.colTimestamp}</th>
                <th className="px-4 py-3">{inv.colSkuPiece}</th>
                <th className="px-4 py-3">{inv.colMovement}</th>
                <th className="px-4 py-3 text-right">{inv.colDelta}</th>
                <th className="px-4 py-3 text-right">{inv.colOnHand}</th>
                <th className="px-4 py-3 text-right">{inv.colReserved}</th>
                <th className="px-4 py-3">{inv.colReason}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {!data?.movements.length ? (
                <tr>
                  <td colSpan={7} className="p-4">
                    <AdminEmptyState
                      title={dict.common.noResults}
                      description={inv.desc}
                    />
                  </td>
                </tr>
              ) : (
                data.movements.map((m) => (
                  <tr key={m.id} className="hover:bg-bg-hover/65">
                    <td className="px-4 py-3 text-[11px] tabular-nums text-fg-muted">
                      {formatDateTime(m.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-[11px] text-accent">
                        {m.sku}
                      </span>
                      <p className="text-fg-primary">{m.productName}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={m.movementType} />
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-fg-primary">
                      {m.quantityDelta > 0
                        ? `+${m.quantityDelta}`
                        : m.quantityDelta}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[11px] tabular-nums text-fg-muted">
                      {m.previousOnHand} → {m.newOnHand}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[11px] tabular-nums text-fg-muted">
                      {m.previousReserved} → {m.newReserved}
                    </td>
                    <td className="px-4 py-3 text-[11.5px] text-fg-secondary">
                      {m.referenceId ? (
                        <span className="mr-1.5 font-mono text-[11px] text-accent">
                          [{m.referenceId}]
                        </span>
                      ) : null}
                      {m.reason}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === "suppliers" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {!data?.suppliers.length ? (
            <div className="sm:col-span-2 lg:col-span-3">
              <AdminEmptyState
                title={dict.common.noResults}
                description={inv.registerSupplierTitle}
              />
            </div>
          ) : (
            data.suppliers.map((s) => (
              <div
                key={s.id}
                className="border border-border-default bg-bg-card p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                      {s.code}
                    </p>
                    <h3 className="mt-1 font-display text-xl text-fg-primary">
                      {s.name}
                    </h3>
                  </div>
                  <StatusBadge status={s.isActive ? "active" : "inactive"} />
                </div>
                {s.materialsSupplied ? (
                  <p className="mt-2 text-[12px] text-fg-secondary">
                    {s.materialsSupplied}
                  </p>
                ) : null}
                <div className="mt-4 space-y-1 border-t border-border-subtle pt-3 text-[11px] text-fg-muted">
                  {s.contactName ? (
                    <p>
                      {inv.contactPerson}: {s.contactName}
                    </p>
                  ) : null}
                  {s.phone ? <p>Tel: {s.phone}</p> : null}
                  <p>{[s.city, s.country].filter(Boolean).join(", ")}</p>
                </div>
              </div>
            ))
          )}
        </div>
      ) : null}

      {tab === "po" ? (
        <div className="overflow-x-auto border border-border-default bg-bg-card">
          <table className="w-full min-w-[880px] border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-border-default bg-bg-raised/60 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
                <th className="px-4 py-3">PO</th>
                <th className="px-4 py-3">{inv.newSupplier}</th>
                <th className="px-4 py-3">{inv.skuToReplenish}</th>
                <th className="px-4 py-3 text-right">{inv.unitCostRwf}</th>
                <th className="px-4 py-3">{dict.common.status}</th>
                <th className="px-4 py-3 text-right">
                  {dict.common.actions}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {!data?.purchaseOrders.length ? (
                <tr>
                  <td colSpan={6} className="p-4">
                    <AdminEmptyState
                      title={dict.common.noResults}
                      description={inv.issuePoTitle}
                    />
                  </td>
                </tr>
              ) : (
                data.purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-bg-hover/65">
                    <td className="px-4 py-3 font-mono text-[11.5px] text-fg-primary">
                      {po.poNumber}
                    </td>
                    <td className="px-4 py-3 text-fg-primary">
                      {po.supplierName}
                    </td>
                    <td className="px-4 py-3 text-[11.5px] text-fg-muted">
                      {po.items
                        .map((i) => `${i.quantity}× ${i.sku}`)
                        .join(", ")}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-fg-primary">
                      {formatRwf(po.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={po.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {po.status !== "received" ? (
                        <button
                          type="button"
                          onClick={() => void handleReceivePo(po.id, po.poNumber)}
                          className={adminCompactDarkBtn}
                        >
                          <Truck size={11} aria-hidden="true" />{" "}
                          {inv.receiveStock}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-fg-muted">
                          <CheckCircle2 size={12} aria-hidden="true" />{" "}
                          {inv.receivedLabel}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Adjust Stock Modal */}
      <AdminModal
        open={Boolean(selectedSku)}
        title={
          selectedSku
            ? `${inv.adjustStockTitle} · ${selectedSku.sku}`
            : inv.adjustStockTitle
        }
        subtitle={selectedSku?.productName}
        onClose={() => setSelectedSku(null)}
      >
        {selectedSku ? (
          <form onSubmit={handleSaveAdjust} className="space-y-4">
            <div className="grid grid-cols-3 gap-3 border border-border-default bg-bg-raised/60 p-3 text-center">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  {inv.currentOnHand}
                </p>
                <p className="mt-1 font-display text-2xl text-fg-primary">
                  {selectedSku.quantityOnHand}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  {inv.colReserved}
                </p>
                <p className="mt-1 font-display text-2xl text-accent">
                  {selectedSku.quantityReserved}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  {inv.newOnHand}
                </p>
                <p className="mt-1 font-display text-2xl text-fg-primary">
                  {Math.max(0, selectedSku.quantityOnHand + delta)}
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
                  {inv.qtyChange}
                </span>
                <input
                  type="number"
                  value={delta}
                  onChange={(e) => setDelta(Number(e.target.value) || 0)}
                  className={`mt-1.5 ${adminInputClass}`}
                />
              </label>

              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
                  {inv.movementType}
                </span>
                <select
                  value={adjType}
                  onChange={(e) =>
                    setAdjType(e.target.value as typeof adjType)
                  }
                  className={`mt-1.5 ${adminSelectClass}`}
                >
                  <option value="restock">Restock</option>
                  <option value="audit_correction">Audit Correction</option>
                  <option value="showroom_transfer">Showroom Transfer</option>
                  <option value="damage_writeoff">Damage / Write-off</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
                {inv.reasonAudit}
              </span>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required={delta !== 0}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
                  {inv.lowThresholdLabel}
                </span>
                <input
                  type="number"
                  min={0}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value) || 0)}
                  className={`mt-1.5 ${adminInputClass}`}
                />
              </label>

              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
                  {inv.warehouseLabel}
                </span>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={`mt-1.5 ${adminInputClass}`}
                />
              </label>
            </div>

            <label className="flex items-center gap-2 text-[12px] text-fg-primary">
              <input
                type="checkbox"
                checked={allowBackorder}
                onChange={(e) => setAllowBackorder(e.target.checked)}
                className="accent-accent"
              />
              {inv.allowMadeToOrder}
            </label>

            <div className="flex justify-end gap-2 border-t border-border-default pt-4">
              <button
                type="button"
                onClick={() => setSelectedSku(null)}
                className={adminSecondaryBtn}
              >
                {dict.common.cancel}
              </button>
              <button type="submit" disabled={saving} className={adminDarkBtn}>
                {saving ? dict.common.saving : inv.saveStockBtn}
              </button>
            </div>
          </form>
        ) : null}
      </AdminModal>

      {/* Supplier Modal */}
      <AdminModal
        open={supplierModal}
        title={inv.registerSupplierTitle}
        onClose={() => setSupplierModal(false)}
      >
        <form onSubmit={handleSaveSupplier} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
              {inv.supplierName} *
            </span>
            <input
              type="text"
              required
              value={supName}
              onChange={(e) => setSupName(e.target.value)}
              className={`mt-1 ${adminInputClass}`}
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
                {inv.contactPerson}
              </span>
              <input
                type="text"
                value={supContact}
                onChange={(e) => setSupContact(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
                {dict.checkout.telephone}
              </span>
              <input
                type="text"
                value={supPhone}
                onChange={(e) => setSupPhone(e.target.value)}
                placeholder="+250 788..."
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
          </div>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
              {dict.checkout.city}
            </span>
            <input
              type="text"
              value={supCity}
              onChange={(e) => setSupCity(e.target.value)}
              className={`mt-1 ${adminInputClass}`}
            />
          </label>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
              {inv.materialsSupplied}
            </span>
            <input
              type="text"
              value={supMaterials}
              onChange={(e) => setSupMaterials(e.target.value)}
              className={`mt-1 ${adminInputClass}`}
            />
          </label>
          <div className="flex justify-end gap-2 border-t border-border-default pt-4">
            <button
              type="button"
              onClick={() => setSupplierModal(false)}
              className={adminSecondaryBtn}
            >
              {dict.common.cancel}
            </button>
            <button type="submit" disabled={saving} className={adminDarkBtn}>
              {inv.saveSupplier}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Purchase Order Modal */}
      <AdminModal
        open={poModal}
        title={inv.issuePoTitle}
        onClose={() => setPoModal(false)}
      >
        <form onSubmit={handleCreatePo} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
              {inv.newSupplier} *
            </span>
            <select
              required
              value={poSupplierId}
              onChange={(e) => setPoSupplierId(e.target.value)}
              className={`mt-1 ${adminSelectClass}`}
            >
              <option value="">—</option>
              {data?.suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
              {inv.skuToReplenish} *
            </span>
            <select
              required
              value={poInventoryId}
              onChange={(e) => setPoInventoryId(e.target.value)}
              className={`mt-1 ${adminSelectClass}`}
            >
              {data?.items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.sku} — {item.productName}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
                {dict.common.quantity}
              </span>
              <input
                type="number"
                min={1}
                required
                value={poQty}
                onChange={(e) => setPoQty(Number(e.target.value) || 1)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.15em] text-fg-muted">
                {inv.unitCostRwf}
              </span>
              <input
                type="number"
                min={0}
                required
                value={poCost}
                onChange={(e) => setPoCost(Number(e.target.value) || 0)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 border-t border-border-default pt-4">
            <button
              type="button"
              onClick={() => setPoModal(false)}
              className={adminSecondaryBtn}
            >
              {dict.common.cancel}
            </button>
            <button
              type="submit"
              disabled={saving || !data?.suppliers.length}
              className={adminDarkBtn}
            >
              {inv.issuePoBtn} ({formatRwf(poQty * poCost)})
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
