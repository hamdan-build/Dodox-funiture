"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Bell,
  Building2,
  CheckCircle2,
  Globe,
  Percent,
  RefreshCw,
  RotateCcw,
  Save,
  Sliders,
  Truck,
} from "lucide-react";
import { adminFetch, ClientApiError } from "@/components/admin/api-client";
import {
  adminDarkBtn,
  adminInputClass,
  AdminPageHeader,
  adminSecondaryBtn,
  adminTextareaClass,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import {
  CANONICAL_SETTING_KEYS,
  createDefaultSettingsFormValues,
  hydrateSettingsFormValues,
  serializeSettingsFormToUpdates,
  type SiteSettingsFormValues,
} from "@/lib/settings/defaults";
import { useUiStore } from "@/store/ui";

interface SettingEntry {
  key: string;
  value: unknown;
  groupName: string;
  label: string;
  isPublic: boolean;
  updatedAt?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AdminSettingsPage() {
  const { dict, f, formatDate } = useI18n();
  const s = dict.admin.settings;
  const pushToast = useUiStore((st) => st.pushToast);

  const [form, setForm] = useState<SiteSettingsFormValues>(() =>
    createDefaultSettingsFormValues(),
  );
  const [savedSnapshot, setSavedSnapshot] = useState<SiteSettingsFormValues>(
    () => createDefaultSettingsFormValues(),
  );
  const [customItems, setCustomItems] = useState<SettingEntry[]>([]);
  const [customDraft, setCustomDraft] = useState<Record<string, string>>({});
  const [savedCustomDraft, setSavedCustomDraft] = useState<
    Record<string, string>
  >({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [usingFallbackDefaults, setUsingFallbackDefaults] = useState(false);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await adminFetch<{ items: SettingEntry[] }>(
        "/api/admin/settings",
      );
      const list = Array.isArray(res?.items) ? res.items : [];
      setPermissionDenied(false);

      const hydrated = hydrateSettingsFormValues(list);
      setForm(hydrated);
      setSavedSnapshot(hydrated);
      setUsingFallbackDefaults(list.length === 0);

      const extras = list.filter(
        (entry) => !CANONICAL_SETTING_KEYS.has(entry.key),
      );
      setCustomItems(extras);
      const extraMap: Record<string, string> = {};
      for (const entry of extras) {
        extraMap[entry.key] =
          typeof entry.value === "string"
            ? entry.value
            : JSON.stringify(entry.value);
      }
      setCustomDraft(extraMap);
      setSavedCustomDraft(extraMap);

      const mostRecent = list
        .map((i) => i.updatedAt)
        .filter((ts): ts is string => Boolean(ts))
        .sort()
        .at(-1);
      setLastUpdatedAt(mostRecent ?? null);
    } catch (err) {
      const isForbidden = err instanceof ClientApiError && err.status === 403;
      setPermissionDenied(isForbidden);
      const msg = isForbidden
        ? s.permissionDeniedNotice
        : err instanceof ClientApiError
          ? err.message
          : dict.checkout.toastErrorFallback;
      setLoadError(msg);
      setUsingFallbackDefaults(true);
      pushToast({
        title: s.toastLoadError,
        description: msg,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [
    pushToast,
    s.toastLoadError,
    s.permissionDeniedNotice,
    dict.checkout.toastErrorFallback,
  ]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateField = <K extends keyof SiteSettingsFormValues>(
    field: K,
    value: SiteSettingsFormValues[K],
  ) => {
    setSaveSuccess(null);
    setSaveError(null);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const isDirty = useMemo(() => {
    if (JSON.stringify(form) !== JSON.stringify(savedSnapshot)) {
      return true;
    }
    return JSON.stringify(customDraft) !== JSON.stringify(savedCustomDraft);
  }, [form, savedSnapshot, customDraft, savedCustomDraft]);

  const handleReset = () => {
    setForm(savedSnapshot);
    setCustomDraft(savedCustomDraft);
    setSaveError(null);
    setSaveSuccess(null);
  };

  const validateBeforeSave = (): string | null => {
    if (
      !form.storeName.trim() ||
      !form.logoUrl.trim() ||
      !form.contactEmail.trim() ||
      !form.contactPhone.trim() ||
      !form.whatsappNumber.trim() ||
      !form.showroomAddress.trim() ||
      !form.showroomHours.trim() ||
      !form.currency.trim() ||
      !form.orderReferencePrefix.trim() ||
      !form.careProtectionTitle.trim() ||
      !form.seoDefaultTitle.trim()
    ) {
      return s.validationRequired;
    }

    if (
      !EMAIL_RE.test(form.contactEmail.trim()) ||
      !EMAIL_RE.test(form.adminNotificationEmail.trim())
    ) {
      return s.validationEmail;
    }

    if (
      !Number.isFinite(form.vatRateBps) ||
      form.vatRateBps < 0 ||
      form.vatRateBps > 10000
    ) {
      return s.validationVatRange;
    }

    return null;
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (permissionDenied || saving) return;

    setSaveError(null);
    setSaveSuccess(null);

    const validationMessage = validateBeforeSave();
    if (validationMessage) {
      setSaveError(validationMessage);
      pushToast({
        title: dict.admin.productEditor.toastSaveFailed,
        description: validationMessage,
        variant: "error",
      });
      return;
    }

    setSaving(true);
    try {
      const canonicalUpdates = serializeSettingsFormToUpdates(form);

      const extraUpdates = customItems.map((item) => {
        const raw = customDraft[item.key] ?? "";
        let parsed: unknown = raw;
        if (typeof item.value === "number") {
          const n = Number(raw);
          parsed = Number.isFinite(n) ? Math.round(n) : item.value;
        } else if (typeof item.value === "boolean") {
          parsed = raw === "true";
        } else if (typeof item.value === "object" && item.value !== null) {
          try {
            parsed = JSON.parse(raw);
          } catch {
            parsed = item.value;
          }
        }
        return {
          key: item.key,
          value: parsed,
          groupName: item.groupName,
          label: item.label,
          isPublic: item.isPublic,
        };
      });

      const res = await adminFetch<{ items: SettingEntry[] }>(
        "/api/admin/settings",
        {
          method: "PUT",
          body: JSON.stringify({
            updates: [...canonicalUpdates, ...extraUpdates],
          }),
        },
      );

      const list = Array.isArray(res?.items) ? res.items : [];
      if (list.length > 0) {
        const hydrated = hydrateSettingsFormValues(list);
        setForm(hydrated);
        setSavedSnapshot(hydrated);
        setUsingFallbackDefaults(false);
        setLoadError(null);

        const extras = list.filter(
          (entry) => !CANONICAL_SETTING_KEYS.has(entry.key),
        );
        setCustomItems(extras);
        const extraMap: Record<string, string> = {};
        for (const entry of extras) {
          extraMap[entry.key] =
            typeof entry.value === "string"
              ? entry.value
              : JSON.stringify(entry.value);
        }
        setCustomDraft(extraMap);
        setSavedCustomDraft(extraMap);

        const mostRecent = list
          .map((i) => i.updatedAt)
          .filter((ts): ts is string => Boolean(ts))
          .sort()
          .at(-1);
        setLastUpdatedAt(mostRecent ?? new Date().toISOString());
      } else {
        setSavedSnapshot(form);
        setSavedCustomDraft(customDraft);
        setLastUpdatedAt(new Date().toISOString());
      }

      setSaveSuccess(s.toastSavedDesc);
      pushToast({
        title: s.toastSaved,
        description: s.toastSavedDesc,
        variant: "success",
      });
    } catch (err) {
      const msg =
        err instanceof ClientApiError
          ? err.message
          : dict.checkout.toastErrorFallback;
      setSaveError(msg);
      pushToast({
        title: dict.admin.productEditor.toastSaveFailed,
        description: msg,
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const vatPercentDisplay = useMemo(() => {
    const bps = Number.isFinite(form.vatRateBps)
      ? Math.max(0, form.vatRateBps)
      : 0;
    return (bps / 100).toFixed(2).replace(/\.00$/, "");
  }, [form.vatRateBps]);

  const inputsDisabled = saving || permissionDenied;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow={s.eyebrow}
        title={s.title}
        description={s.desc}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {isDirty ? (
              <button
                type="button"
                onClick={handleReset}
                disabled={saving}
                className={adminSecondaryBtn}
              >
                <RotateCcw size={13} aria-hidden="true" />
                {s.resetBtn}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={inputsDisabled}
              className={`${adminDarkBtn} h-9 px-5`}
            >
              <Save size={14} aria-hidden="true" />
              {saving ? s.savingBtn : s.saveBtn}
            </button>
          </div>
        }
      />

      {/* Status & diagnostic banners */}
      {loading ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 border border-border-default bg-bg-card px-4 py-3 text-[12px] text-fg-muted"
        >
          <RefreshCw size={14} className="animate-spin text-accent" aria-hidden="true" />
          <span>{s.loadingConfig}</span>
        </div>
      ) : null}

      {loadError ? (
        <div
          role="alert"
          className="flex flex-col gap-3 border border-status-error-border bg-status-error-bg px-4 py-3.5 text-status-error-fg sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div className="text-[12.5px] leading-relaxed">
              <p className="font-medium">{s.toastLoadError}</p>
              <p className="mt-0.5 opacity-95">{loadError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className={adminSecondaryBtn}
          >
            <RefreshCw size={13} aria-hidden="true" />
            {s.retryBtn}
          </button>
        </div>
      ) : null}

      {saveError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-status-error-border bg-status-error-bg px-4 py-3.5 text-[12.5px] text-status-error-fg"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">
              {dict.admin.productEditor.toastSaveFailed}
            </p>
            <p className="mt-0.5">{saveError}</p>
          </div>
        </div>
      ) : null}

      {saveSuccess ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 border border-status-success-border bg-status-success-bg px-4 py-3.5 text-[12.5px] text-status-success-fg"
        >
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">{s.toastSaved}</p>
            <p className="mt-0.5">{saveSuccess}</p>
          </div>
        </div>
      ) : null}

      {!loading && usingFallbackDefaults && !loadError ? (
        <div
          role="status"
          className="border border-status-info-border bg-status-info-bg px-4 py-3 text-[12px] text-status-info-fg"
        >
          {s.defaultsFallbackNotice}
        </div>
      ) : null}

      {!loading && (lastUpdatedAt || isDirty) ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-fg-muted">
          {lastUpdatedAt ? (
            <span>{f(s.lastSavedAt, { date: formatDate(lastUpdatedAt) })}</span>
          ) : (
            <span />
          )}
          {isDirty ? (
            <span className="font-medium uppercase tracking-[0.12em] text-accent">
              {s.unsavedNotice}
            </span>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Showroom & Concierge Contact Details */}
        <section
          aria-labelledby="settings-contact-heading"
          className="border border-border-default bg-bg-card p-5 shadow-[var(--shadow-card)] sm:p-6"
        >
          <div className="flex items-start gap-3 border-b border-border-subtle pb-4">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-border-default bg-bg-raised text-accent">
              <Building2 size={16} aria-hidden="true" />
            </span>
            <div>
              <h2
                id="settings-contact-heading"
                className="font-display text-2xl text-fg-primary"
              >
                {s.sectionContactTitle}
              </h2>
              <p className="mt-0.5 text-[12px] leading-relaxed text-fg-muted">
                {s.sectionContactDesc}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldContactEmail}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (contact_email)
                </span>
              </span>
              <input
                type="email"
                required
                disabled={inputsDisabled}
                value={form.contactEmail}
                onChange={(e) => updateField("contactEmail", e.target.value)}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldContactPhone}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (contact_phone)
                </span>
              </span>
              <input
                type="text"
                required
                disabled={inputsDisabled}
                value={form.contactPhone}
                onChange={(e) => updateField("contactPhone", e.target.value)}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldWhatsappNumber}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (whatsapp_number)
                </span>
              </span>
              <input
                type="text"
                required
                disabled={inputsDisabled}
                value={form.whatsappNumber}
                onChange={(e) => updateField("whatsappNumber", e.target.value)}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldShowroomHours}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (showroom_hours)
                </span>
              </span>
              <input
                type="text"
                required
                disabled={inputsDisabled}
                value={form.showroomHours}
                onChange={(e) => updateField("showroomHours", e.target.value)}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldShowroomAddress}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (showroom_address)
                </span>
              </span>
              <input
                type="text"
                required
                disabled={inputsDisabled}
                value={form.showroomAddress}
                onChange={(e) => updateField("showroomAddress", e.target.value)}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldInstagramUrl}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (social_links.instagram)
                </span>
              </span>
              <input
                type="url"
                disabled={inputsDisabled}
                value={form.instagramUrl}
                onChange={(e) => updateField("instagramUrl", e.target.value)}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldPinterestUrl}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (social_links.pinterest)
                </span>
              </span>
              <input
                type="url"
                disabled={inputsDisabled}
                value={form.pinterestUrl}
                onChange={(e) => updateField("pinterestUrl", e.target.value)}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>
          </div>
        </section>

        {/* 2. Rwanda VAT Configuration */}
        <section
          aria-labelledby="settings-vat-heading"
          className="border border-border-default bg-bg-card p-5 shadow-[var(--shadow-card)] sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-border-default bg-bg-raised text-accent">
                <Percent size={16} aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="settings-vat-heading"
                  className="font-display text-2xl text-fg-primary"
                >
                  {s.sectionVatTitle}
                </h2>
                <p className="mt-0.5 text-[12px] leading-relaxed text-fg-muted">
                  {s.sectionVatDesc}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center border border-border-strong bg-bg-raised px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-fg-primary">
              {f(s.vatEffectiveLabel, { percent: vatPercentDisplay })}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldVatRateBps}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (vat_rate_bps)
                </span>
              </span>
              <input
                type="number"
                min={0}
                max={10000}
                step={1}
                required
                disabled={inputsDisabled}
                value={form.vatRateBps}
                onChange={(e) =>
                  updateField(
                    "vatRateBps",
                    e.target.value === "" ? 0 : Number(e.target.value),
                  )
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <div className="flex items-end pb-1">
              <label className="flex cursor-pointer items-center gap-2.5 border border-border-input bg-bg-input px-3.5 py-2.5 text-[12.5px] text-fg-primary">
                <input
                  type="checkbox"
                  disabled={inputsDisabled}
                  checked={form.pricesIncludeVat}
                  onChange={(e) =>
                    updateField("pricesIncludeVat", e.target.checked)
                  }
                  className="h-4 w-4 accent-[var(--accent-primary)]"
                />
                <span>{s.fieldPricesIncludeVat}</span>
              </label>
            </div>

            <label className="block sm:col-span-2">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldVatNote}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (vat_config.ownerVerificationNote)
                </span>
              </span>
              <textarea
                rows={2}
                disabled={inputsDisabled}
                value={form.vatVerificationNote}
                onChange={(e) =>
                  updateField("vatVerificationNote", e.target.value)
                }
                className={`mt-1.5 ${adminTextareaClass}`}
              />
            </label>
          </div>
        </section>

        {/* 3. White-Glove Delivery Thresholds & Care Protection */}
        <section
          aria-labelledby="settings-delivery-heading"
          className="border border-border-default bg-bg-card p-5 shadow-[var(--shadow-card)] sm:p-6"
        >
          <div className="flex items-start gap-3 border-b border-border-subtle pb-4">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-border-default bg-bg-raised text-accent">
              <Truck size={16} aria-hidden="true" />
            </span>
            <div>
              <h2
                id="settings-delivery-heading"
                className="font-display text-2xl text-fg-primary"
              >
                {s.sectionDeliveryTitle}
              </h2>
              <p className="mt-0.5 text-[12px] leading-relaxed text-fg-muted">
                {s.sectionDeliveryDesc}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldPrivilegeThreshold}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (privilege_threshold)
                </span>
              </span>
              <input
                type="number"
                min={0}
                step={1000}
                required
                disabled={inputsDisabled}
                value={form.privilegeThreshold}
                onChange={(e) =>
                  updateField(
                    "privilegeThreshold",
                    e.target.value === "" ? 0 : Number(e.target.value),
                  )
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldKigaliFee}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (delivery_config.kigaliWhiteGloveFee)
                </span>
              </span>
              <input
                type="number"
                min={0}
                step={1000}
                disabled={inputsDisabled}
                value={form.kigaliWhiteGloveFee}
                onChange={(e) =>
                  updateField(
                    "kigaliWhiteGloveFee",
                    e.target.value === "" ? 0 : Number(e.target.value),
                  )
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldRegionalFee}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (delivery_config.regionalCourierFee)
                </span>
              </span>
              <input
                type="number"
                min={0}
                step={1000}
                disabled={inputsDisabled}
                value={form.regionalCourierFee}
                onChange={(e) =>
                  updateField(
                    "regionalCourierFee",
                    e.target.value === "" ? 0 : Number(e.target.value),
                  )
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <div className="flex items-end pb-1">
              <label className="flex cursor-pointer items-center gap-2.5 border border-border-input bg-bg-input px-3.5 py-2.5 text-[12.5px] text-fg-primary">
                <input
                  type="checkbox"
                  disabled={inputsDisabled}
                  checked={form.regionalQuotedAfterReview}
                  onChange={(e) =>
                    updateField("regionalQuotedAfterReview", e.target.checked)
                  }
                  className="h-4 w-4 accent-[var(--accent-primary)]"
                />
                <span>{s.fieldRegionalQuoted}</span>
              </label>
            </div>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldCarePrice}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (care_protection_price)
                </span>
              </span>
              <input
                type="number"
                min={0}
                step={1000}
                required
                disabled={inputsDisabled}
                value={form.careProtectionPrice}
                onChange={(e) =>
                  updateField(
                    "careProtectionPrice",
                    e.target.value === "" ? 0 : Number(e.target.value),
                  )
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldCareTitle}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (delivery_config.careProtectionTitle)
                </span>
              </span>
              <input
                type="text"
                required
                disabled={inputsDisabled}
                value={form.careProtectionTitle}
                onChange={(e) =>
                  updateField("careProtectionTitle", e.target.value)
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldCareDesc}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (delivery_config.careProtectionDescription)
                </span>
              </span>
              <textarea
                rows={2}
                disabled={inputsDisabled}
                value={form.careProtectionDescription}
                onChange={(e) =>
                  updateField("careProtectionDescription", e.target.value)
                }
                className={`mt-1.5 ${adminTextareaClass}`}
              />
            </label>
          </div>
        </section>

        {/* 4. Operational Alerts */}
        <section
          aria-labelledby="settings-alerts-heading"
          className="border border-border-default bg-bg-card p-5 shadow-[var(--shadow-card)] sm:p-6"
        >
          <div className="flex items-start gap-3 border-b border-border-subtle pb-4">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-border-default bg-bg-raised text-accent">
              <Bell size={16} aria-hidden="true" />
            </span>
            <div>
              <h2
                id="settings-alerts-heading"
                className="font-display text-2xl text-fg-primary"
              >
                {s.sectionAlertsTitle}
              </h2>
              <p className="mt-0.5 text-[12px] leading-relaxed text-fg-muted">
                {s.sectionAlertsDesc}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldAlertEmail}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (operational_alerts.adminNotificationEmail)
                </span>
              </span>
              <input
                type="email"
                required
                disabled={inputsDisabled}
                value={form.adminNotificationEmail}
                onChange={(e) =>
                  updateField("adminNotificationEmail", e.target.value)
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldLowStockThreshold}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (operational_alerts.defaultLowStockThreshold)
                </span>
              </span>
              <input
                type="number"
                min={0}
                step={1}
                disabled={inputsDisabled}
                value={form.defaultLowStockThreshold}
                onChange={(e) =>
                  updateField(
                    "defaultLowStockThreshold",
                    e.target.value === "" ? 0 : Number(e.target.value),
                  )
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <div className="grid grid-cols-1 gap-3 pt-1 sm:col-span-2 sm:grid-cols-3">
              <label className="flex cursor-pointer items-center gap-2.5 border border-border-input bg-bg-input px-3.5 py-2.5 text-[12px] text-fg-primary">
                <input
                  type="checkbox"
                  disabled={inputsDisabled}
                  checked={form.notifyOnNewOrder}
                  onChange={(e) =>
                    updateField("notifyOnNewOrder", e.target.checked)
                  }
                  className="h-4 w-4 shrink-0 accent-[var(--accent-primary)]"
                />
                <span>{s.fieldNotifyNewOrder}</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 border border-border-input bg-bg-input px-3.5 py-2.5 text-[12px] text-fg-primary">
                <input
                  type="checkbox"
                  disabled={inputsDisabled}
                  checked={form.notifyOnAtelierEnquiry}
                  onChange={(e) =>
                    updateField("notifyOnAtelierEnquiry", e.target.checked)
                  }
                  className="h-4 w-4 shrink-0 accent-[var(--accent-primary)]"
                />
                <span>{s.fieldNotifyAtelier}</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 border border-border-input bg-bg-input px-3.5 py-2.5 text-[12px] text-fg-primary">
                <input
                  type="checkbox"
                  disabled={inputsDisabled}
                  checked={form.notifyOnContactMessage}
                  onChange={(e) =>
                    updateField("notifyOnContactMessage", e.target.checked)
                  }
                  className="h-4 w-4 shrink-0 accent-[var(--accent-primary)]"
                />
                <span>{s.fieldNotifyContact}</span>
              </label>
            </div>
          </div>
        </section>

        {/* 5. Storefront, Order Reference & SEO Defaults */}
        <section
          aria-labelledby="settings-storefront-heading"
          className="border border-border-default bg-bg-card p-5 shadow-[var(--shadow-card)] sm:p-6"
        >
          <div className="flex items-start gap-3 border-b border-border-subtle pb-4">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-border-default bg-bg-raised text-accent">
              <Globe size={16} aria-hidden="true" />
            </span>
            <div>
              <h2
                id="settings-storefront-heading"
                className="font-display text-2xl text-fg-primary"
              >
                {s.sectionStorefrontTitle}
              </h2>
              <p className="mt-0.5 text-[12px] leading-relaxed text-fg-muted">
                {s.sectionStorefrontDesc}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldStoreName}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (store_name)
                </span>
              </span>
              <input
                type="text"
                required
                disabled={inputsDisabled}
                value={form.storeName}
                onChange={(e) => updateField("storeName", e.target.value)}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldLogoUrl}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (logo_url)
                </span>
              </span>
              <input
                type="text"
                required
                disabled={inputsDisabled}
                value={form.logoUrl}
                onChange={(e) => updateField("logoUrl", e.target.value)}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldCurrency}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (currency)
                </span>
              </span>
              <input
                type="text"
                maxLength={6}
                required
                disabled={inputsDisabled}
                value={form.currency}
                onChange={(e) =>
                  updateField("currency", e.target.value.toUpperCase())
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldOrderPrefix}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (order_reference_prefix)
                </span>
              </span>
              <input
                type="text"
                maxLength={16}
                required
                disabled={inputsDisabled}
                value={form.orderReferencePrefix}
                onChange={(e) =>
                  updateField(
                    "orderReferencePrefix",
                    e.target.value.toUpperCase(),
                  )
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <div className="pt-2 sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 border border-border-input bg-bg-input px-3.5 py-2.5 text-[12.5px] text-fg-primary">
                <input
                  type="checkbox"
                  disabled={inputsDisabled}
                  checked={form.announcementEnabled}
                  onChange={(e) =>
                    updateField("announcementEnabled", e.target.checked)
                  }
                  className="h-4 w-4 accent-[var(--accent-primary)]"
                />
                <span>{s.fieldAnnouncementEnabled}</span>
              </label>
            </div>

            <label className="block sm:col-span-2">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldAnnouncementMessages}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (announcement_banner.messages)
                </span>
              </span>
              <textarea
                rows={3}
                disabled={inputsDisabled}
                value={form.announcementMessagesText}
                onChange={(e) =>
                  updateField("announcementMessagesText", e.target.value)
                }
                className={`mt-1.5 ${adminTextareaClass}`}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldAnnouncementMobile}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (announcement_banner.mobileMessage)
                </span>
              </span>
              <input
                type="text"
                disabled={inputsDisabled}
                value={form.announcementMobileMessage}
                onChange={(e) =>
                  updateField("announcementMobileMessage", e.target.value)
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldAnnouncementCtaLabel}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (announcement_banner.ctaLabel)
                </span>
              </span>
              <input
                type="text"
                disabled={inputsDisabled}
                value={form.announcementCtaLabel}
                onChange={(e) =>
                  updateField("announcementCtaLabel", e.target.value)
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldAnnouncementCtaHref}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (announcement_banner.ctaHref)
                </span>
              </span>
              <input
                type="text"
                disabled={inputsDisabled}
                value={form.announcementCtaHref}
                onChange={(e) =>
                  updateField("announcementCtaHref", e.target.value)
                }
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldSeoTitle}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (seo_defaults.defaultTitle)
                </span>
              </span>
              <input
                type="text"
                required
                disabled={inputsDisabled}
                value={form.seoDefaultTitle}
                onChange={(e) => updateField("seoDefaultTitle", e.target.value)}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldSeoSuffix}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (seo_defaults.titleSuffix)
                </span>
              </span>
              <input
                type="text"
                disabled={inputsDisabled}
                value={form.seoTitleSuffix}
                onChange={(e) => updateField("seoTitleSuffix", e.target.value)}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldSeoDesc}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (seo_defaults.defaultDescription)
                </span>
              </span>
              <textarea
                rows={2}
                disabled={inputsDisabled}
                value={form.seoDefaultDescription}
                onChange={(e) =>
                  updateField("seoDefaultDescription", e.target.value)
                }
                className={`mt-1.5 ${adminTextareaClass}`}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                {s.fieldSeoOgImage}{" "}
                <span className="font-mono text-[9.5px] text-accent">
                  (seo_defaults.ogImage)
                </span>
              </span>
              <input
                type="text"
                disabled={inputsDisabled}
                value={form.seoOgImage}
                onChange={(e) => updateField("seoOgImage", e.target.value)}
                className={`mt-1.5 ${adminInputClass}`}
              />
            </label>
          </div>
        </section>

        {/* 6. Dynamic pass-through for any custom keys stored in site_settings */}
        {customItems.length > 0 ? (
          <section
            aria-labelledby="settings-custom-heading"
            className="border border-border-default bg-bg-card p-5 shadow-[var(--shadow-card)] sm:p-6"
          >
            <div className="flex items-start gap-3 border-b border-border-subtle pb-4">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-border-default bg-bg-raised text-accent">
                <Sliders size={16} aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="settings-custom-heading"
                  className="font-display text-2xl text-fg-primary"
                >
                  {s.sectionCustomTitle}
                </h2>
                <p className="mt-0.5 text-[12px] leading-relaxed text-fg-muted">
                  {s.sectionCustomDesc}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {customItems.map((setting) => (
                <label key={setting.key} className="block">
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                    {setting.label}{" "}
                    <span className="font-mono text-[9.5px] text-accent">
                      ({setting.key})
                    </span>
                  </span>
                  <input
                    type={
                      typeof setting.value === "number" ? "number" : "text"
                    }
                    disabled={inputsDisabled}
                    value={customDraft[setting.key] ?? ""}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        [setting.key]: e.target.value,
                      }))
                    }
                    className={`mt-1.5 ${adminInputClass}`}
                  />
                </label>
              ))}
            </div>
          </section>
        ) : null}

        {/* Bottom action bar */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-default pt-4">
          {isDirty ? (
            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className={adminSecondaryBtn}
            >
              <RotateCcw size={13} aria-hidden="true" />
              {s.resetBtn}
            </button>
          ) : null}
          <button
            type="submit"
            disabled={inputsDisabled}
            className={`${adminDarkBtn} h-10 px-6`}
          >
            <Save size={14} aria-hidden="true" />
            {saving ? s.savingBtn : s.saveBtn}
          </button>
        </div>
      </form>
    </div>
  );
}
