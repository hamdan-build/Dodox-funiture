"use client";

import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Tag, Trash2 } from "lucide-react";
import { adminFetch, ClientApiError } from "@/components/admin/api-client";
import {
  adminCompactBtn,
  adminDangerIconBtn,
  adminDarkBtn,
  AdminEmptyState,
  adminInputClass,
  AdminModal,
  AdminPageHeader,
  adminSecondaryBtn,
  adminSelectClass,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { useUiStore } from "@/store/ui";

interface CouponRow {
  id: string;
  code: string;
  label: string;
  description: string;
  discountType: "fixed" | "percent";
  value: number;
  minimumSubtotal: number;
  maximumDiscount: number | null;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  usageCount: number;
  isActive: boolean;
  isDemo: boolean;
}

interface PromotionRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  campaignType: string;
  discountType: "fixed" | "percent";
  value: number;
  minimumSubtotal: number;
  bannerText: string | null;
  isActive: boolean;
}

export default function AdminPromotionsPage() {
  const { dict, formatRwf } = useI18n();
  const pr = dict.admin.promotions;
  const pushToast = useUiStore((s) => s.pushToast);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [promotions, setPromotions] = useState<PromotionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [couponModal, setCouponModal] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [code, setCode] = useState("");
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"fixed" | "percent">(
    "fixed",
  );
  const [value, setValue] = useState(100000);
  const [minimumSubtotal, setMinimumSubtotal] = useState(500000);
  const [maximumDiscount, setMaximumDiscount] = useState<string>("");
  const [usageLimit, setUsageLimit] = useState<string>("");
  const [isActive, setIsActive] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{
        coupons: CouponRow[];
        promotions: PromotionRow[];
      }>("/api/admin/promotions");
      setCoupons(res.coupons);
      setPromotions(res.promotions);
    } catch (err) {
      pushToast({
        title: pr.toastLoadError,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [pushToast, pr.toastLoadError, dict.checkout.toastErrorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  const openNewCoupon = () => {
    setEditingId(undefined);
    setCode("");
    setLabel("");
    setDescription("");
    setDiscountType("fixed");
    setValue(100000);
    setMinimumSubtotal(500000);
    setMaximumDiscount("");
    setUsageLimit("");
    setIsActive(true);
    setIsDemo(false);
    setCouponModal(true);
  };

  const openEditCoupon = (c: CouponRow) => {
    setEditingId(c.id);
    setCode(c.code);
    setLabel(c.label);
    setDescription(c.description);
    setDiscountType(c.discountType);
    setValue(c.value);
    setMinimumSubtotal(c.minimumSubtotal);
    setMaximumDiscount(c.maximumDiscount ? String(c.maximumDiscount) : "");
    setUsageLimit(c.usageLimit ? String(c.usageLimit) : "");
    setIsActive(c.isActive);
    setIsDemo(c.isDemo);
    setCouponModal(true);
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch("/api/admin/promotions", {
        method: "POST",
        body: JSON.stringify({
          entity: "coupon",
          id: editingId,
          code,
          label,
          description,
          discountType,
          value,
          minimumSubtotal,
          maximumDiscount: maximumDiscount ? Number(maximumDiscount) : null,
          usageLimit: usageLimit ? Number(usageLimit) : null,
          isActive,
          isDemo,
        }),
      });
      pushToast({
        title: editingId ? pr.toastUpdated : pr.toastCreated,
        description: code.toUpperCase(),
        variant: "success",
      });
      setCouponModal(false);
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

  const handleDeleteCoupon = async (id: string, couponCode: string) => {
    try {
      await adminFetch(`/api/admin/promotions?entity=coupon&id=${id}`, {
        method: "DELETE",
      });
      pushToast({
        title: pr.toastDeleted,
        description: couponCode,
        variant: "info",
      });
      await load();
    } catch (err) {
      pushToast({
        title: dict.admin.products.toastOpFailed,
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
        eyebrow={pr.eyebrow}
        title={pr.title}
        description={pr.desc}
        actions={
          <button
            type="button"
            onClick={openNewCoupon}
            className={adminDarkBtn}
          >
            <Plus size={13} aria-hidden="true" /> {pr.newCoupon}
          </button>
        }
      />

      <div className="overflow-x-auto border border-border-default bg-bg-card">
        <table className="w-full min-w-[720px] border-collapse text-left text-[12px]">
          <thead>
            <tr className="border-b border-border-default bg-bg-raised/60 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
              <th className="px-4 py-3">{pr.colCodeLabel}</th>
              <th className="px-4 py-3">{pr.colBenefit}</th>
              <th className="px-4 py-3 text-right">{pr.colMinSubtotal}</th>
              <th className="px-4 py-3 text-right">{pr.colRedemptions}</th>
              <th className="px-4 py-3">{dict.common.status}</th>
              <th className="px-4 py-3 text-right">{dict.common.actions}</th>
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
            ) : !coupons.length ? (
              <tr>
                <td colSpan={6} className="p-4">
                  <AdminEmptyState title={pr.emptyTitle} description={pr.emptyDesc} />
                </td>
              </tr>
            ) : (
              coupons.map((c) => (
                <tr key={c.id} className="hover:bg-bg-hover/65">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Tag
                        size={13}
                        className="text-accent"
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[12px] font-semibold text-fg-primary">
                        {c.code}
                      </span>
                      {c.isDemo ? (
                        <span className="border border-accent/40 bg-peach px-1.5 py-0.5 text-[11px] uppercase tracking-[0.12em] text-peach-ink">
                          {pr.demoBadge}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-fg-muted">
                      {c.label}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono text-fg-primary">
                    {c.discountType === "fixed"
                      ? formatRwf(c.value)
                      : `${c.value}%`}
                    {c.maximumDiscount ? (
                      <span className="block text-[11px] text-fg-muted">
                        Cap: {formatRwf(c.maximumDiscount)}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-fg-muted">
                    {c.minimumSubtotal > 0 ? formatRwf(c.minimumSubtotal) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-fg-primary">
                    {c.usageCount}
                    {c.usageLimit ? ` / ${c.usageLimit}` : " / ∞"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.isActive ? "active" : "inactive"} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditCoupon(c)}
                        className={adminCompactBtn}
                      >
                        <Edit2 size={11} aria-hidden="true" />{" "}
                        {dict.common.edit}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteCoupon(c.id, c.code)}
                        className={adminDangerIconBtn}
                        aria-label={`${dict.common.delete} ${c.code}`}
                      >
                        <Trash2 size={12} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {promotions.length > 0 ? (
        <div className="mt-8">
          <h2 className="mb-3 font-display text-2xl text-fg-primary">
            {pr.seasonalCampaigns}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {promotions.map((p) => (
              <div
                key={p.id}
                className="border border-border-default bg-bg-card p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-fg-primary">{p.name}</h3>
                  <StatusBadge status={p.isActive ? "active" : "inactive"} />
                </div>
                <p className="mt-1 text-[12px] text-fg-muted">
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <AdminModal
        open={couponModal}
        title={editingId ? `${pr.editCouponTitle} · ${code}` : pr.createCouponTitle}
        onClose={() => setCouponModal(false)}
      >
        <form onSubmit={handleSaveCoupon} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {pr.codeLabel} *
              </span>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="KIGALIVIP"
                className={`mt-1 font-mono uppercase ${adminInputClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {pr.displayLabel} *
              </span>
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {pr.discountType}
              </span>
              <select
                value={discountType}
                onChange={(e) =>
                  setDiscountType(e.target.value as "fixed" | "percent")
                }
                className={`mt-1 ${adminSelectClass}`}
              >
                <option value="fixed">{pr.fixedRwf}</option>
                <option value="percent">{pr.percentType}</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {discountType === "fixed" ? pr.amountRwf : pr.percentRange}
              </span>
              <input
                type="number"
                required
                min={1}
                max={discountType === "percent" ? 100 : undefined}
                value={value}
                onChange={(e) => setValue(Number(e.target.value) || 0)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {pr.colMinSubtotal}
              </span>
              <input
                type="number"
                min={0}
                value={minimumSubtotal}
                onChange={(e) => setMinimumSubtotal(Number(e.target.value) || 0)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {pr.maxDiscountCap}
              </span>
              <input
                type="number"
                min={0}
                value={maximumDiscount}
                onChange={(e) => setMaximumDiscount(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {pr.totalUsageCap}
              </span>
              <input
                type="number"
                min={0}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
          </div>

          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {dict.admin.categories.description}
            </span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`mt-1 ${adminInputClass}`}
            />
          </label>

          <div className="flex flex-wrap gap-5 pt-1 text-[12px] text-fg-primary">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="accent-accent"
              />
              {pr.activeAtCheckout}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isDemo}
                onChange={(e) => setIsDemo(e.target.checked)}
                className="accent-accent"
              />
              {pr.markAsDemo}
            </label>
          </div>

          <div className="flex justify-end gap-2 border-t border-border-default pt-4">
            <button
              type="button"
              onClick={() => setCouponModal(false)}
              className={adminSecondaryBtn}
            >
              {dict.common.cancel}
            </button>
            <button type="submit" disabled={saving} className={adminDarkBtn}>
              {saving ? dict.common.saving : pr.saveCoupon}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
