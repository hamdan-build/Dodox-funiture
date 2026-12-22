"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, MapPin, MessageSquarePlus } from "lucide-react";
import { adminFetch, ClientApiError } from "@/components/admin/api-client";
import {
  adminDarkBtn,
  adminInputClass,
  AdminPageHeader,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { useUiStore } from "@/store/ui";

interface CustomerDetail {
  customer: {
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
    acceptsMarketing: boolean;
    isActive: boolean;
    createdAt: string;
  };
  addresses: {
    id: string;
    label: string;
    recipientName: string;
    phone: string;
    city: string;
    district: string;
    addressLine: string;
    landmark: string | null;
    isDefault: boolean;
  }[];
  orders: {
    id: string;
    reference: string;
    status: string;
    itemCount: number;
    totalAmount: number;
    createdAt: string;
  }[];
  atelierEnquiries: {
    id: string;
    reference: string;
    furnitureType: string;
    status: string;
    createdAt: string;
  }[];
  notes: {
    id: string;
    note: string;
    createdAt: string;
    authorEmail: string | null;
  }[];
}

export default function AdminCustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const { dict, f, formatRwf, formatDate, formatDateTime } = useI18n();
  const c = dict.admin.customers;
  const pushToast = useUiStore((s) => s.pushToast);
  const [data, setData] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [acceptsMarketing, setAcceptsMarketing] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<CustomerDetail>(
        `/api/admin/customers/${params.id}`,
      );
      setData(res);
      setFirstName(res.customer.firstName);
      setLastName(res.customer.lastName);
      setPhone(res.customer.phone);
      setCity(res.customer.city ?? "");
      setDistrict(res.customer.district ?? "");
      setAcceptsMarketing(res.customer.acceptsMarketing);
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
  }, [params.id, pushToast, c.toastLoadError, dict.checkout.toastErrorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await adminFetch<CustomerDetail>(
        `/api/admin/customers/${params.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            firstName,
            lastName,
            phone,
            city: city || null,
            district: district || null,
            acceptsMarketing,
          }),
        },
      );
      setData(updated);
      pushToast({
        title: c.toastProfileUpdated,
        variant: "success",
      });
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

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSaving(true);
    try {
      const updated = await adminFetch<CustomerDetail>(
        `/api/admin/customers/${params.id}`,
        {
          method: "POST",
          body: JSON.stringify({ note: noteText }),
        },
      );
      setData(updated);
      setNoteText("");
      pushToast({
        title: c.toastNoteSaved,
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: dict.admin.orders.toastNoteFailed,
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

  if (loading || !data) {
    return (
      <div className="py-12 text-center text-[13px] text-fg-muted">
        {dict.common.loading}
      </div>
    );
  }

  return (
    <div>
      <Link
        href="/admin/customers"
        className="mb-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-fg-muted transition-colors hover:text-fg-primary"
      >
        <ArrowLeft size={13} aria-hidden="true" /> {c.backToClients}
      </Link>

      <AdminPageHeader
        eyebrow={f(c.profileEyebrow, { email: data.customer.email })}
        title={`${data.customer.firstName} ${data.customer.lastName}`}
        description={`${c.colConfirmedSpend}: ${formatRwf(data.customer.confirmedSpendAmount)} (${data.customer.confirmedOrderCount}) · ${formatRwf(data.customer.totalRequestedAmount)}`}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="border border-border-default bg-bg-card p-5">
            <h2 className="font-display text-2xl text-fg-primary">
              {c.orderRequestsHeading}
            </h2>
            {!data.orders.length ? (
              <p className="mt-3 text-[12px] text-fg-muted">{c.noOrdersYet}</p>
            ) : (
              <div className="mt-4 divide-y divide-border-subtle">
                {data.orders.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between py-3 text-[12px]"
                  >
                    <div>
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="font-mono text-[12px] font-medium text-fg-primary hover:text-accent"
                      >
                        {o.reference}
                      </Link>
                      <p className="text-[11px] text-fg-muted">
                        {formatDate(o.createdAt)} ·{" "}
                        {f(
                          o.itemCount === 1
                            ? dict.admin.orders.piecesSingular
                            : dict.admin.orders.piecesPlural,
                          { count: o.itemCount },
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono tabular-nums text-fg-primary">
                        {formatRwf(o.totalAmount)}
                      </span>
                      <StatusBadge status={o.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border border-border-default bg-bg-card p-5">
            <h2 className="font-display text-2xl text-fg-primary">
              {c.savedAddressesHeading}
            </h2>
            {!data.addresses.length ? (
              <p className="mt-3 text-[12px] text-fg-muted">
                {c.noAddressesOnFile}
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {data.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="border border-border-default bg-bg-input p-3.5 text-[12px]"
                  >
                    <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-accent">
                      <MapPin size={12} aria-hidden="true" /> {addr.label}
                    </p>
                    <p className="mt-1 font-medium text-fg-primary">
                      {addr.recipientName}
                    </p>
                    <p className="mt-0.5 text-fg-secondary">
                      {addr.addressLine}
                    </p>
                    <p className="text-fg-muted">
                      {addr.district}, {addr.city}
                    </p>
                    {addr.landmark ? (
                      <p className="mt-1 text-[11px] text-fg-muted">
                        {addr.landmark}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border border-border-default bg-bg-card p-5">
            <h2 className="font-display text-2xl text-fg-primary">
              {c.conciergeNotesHeading}
            </h2>
            <form
              onSubmit={handleAddNote}
              className="mt-3 flex flex-col gap-2 sm:flex-row"
            >
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder={c.notePlaceholder}
                className={`flex-1 ${adminInputClass}`}
              />
              <button
                type="submit"
                disabled={saving}
                className={`${adminDarkBtn} shrink-0`}
              >
                <MessageSquarePlus size={13} aria-hidden="true" /> {c.addNoteBtn}
              </button>
            </form>

            <div className="mt-4 space-y-2.5">
              {data.notes.map((n) => (
                <div
                  key={n.id}
                  className="border border-border-default bg-bg-input p-3 text-[12px]"
                >
                  <p className="text-fg-primary">{n.note}</p>
                  <p className="mt-1 text-[10.5px] text-fg-muted">
                    {n.authorEmail ?? "Concierge"} ·{" "}
                    {formatDateTime(n.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border border-border-default bg-bg-card p-5">
          <h2 className="font-display text-2xl text-fg-primary">
            {c.editClientDetails}
          </h2>
          <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
            <label className="block">
              <span className="text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.checkout.firstName}
              </span>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.checkout.lastName}
              </span>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.checkout.telephone}
              </span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                  {dict.checkout.city}
                </span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={`mt-1 ${adminInputClass}`}
                />
              </label>
              <label className="block">
                <span className="text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                  {dict.checkout.district}
                </span>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className={`mt-1 ${adminInputClass}`}
                />
              </label>
            </div>

            <label className="flex items-center gap-2 pt-1 text-[12px] text-fg-primary">
              <input
                type="checkbox"
                checked={acceptsMarketing}
                onChange={(e) => setAcceptsMarketing(e.target.checked)}
                className="accent-accent"
              />
              {c.optInLabel}
            </label>

            <button
              type="submit"
              disabled={saving}
              className={`${adminDarkBtn} mt-2 w-full`}
            >
              {c.saveProfileBtn}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
