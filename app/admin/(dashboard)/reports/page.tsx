"use client";

import { useCallback, useEffect, useState } from "react";
import { BarChart3, Boxes, Compass, ShoppingBag } from "lucide-react";
import { adminFetch, ClientApiError } from "@/components/admin/api-client";
import {
  adminFilterPillClass,
  AdminPageHeader,
  MetricCard,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { useUiStore } from "@/store/ui";

interface AnalyticsPayload {
  windowDays: number;
  commerce: {
    totalOrderRequests: number;
    confirmedOrdersCount: number;
    requestedValueRwf: number;
    confirmedRevenueRwf: number;
    averageOrderValueRwf: number;
    vatEstimateRwf: number;
    conversionRatePercent: number;
  };
  statusBreakdown: {
    status: string;
    count: number;
    totalAmount: number;
  }[];
  deliveryBreakdown: {
    method: string;
    count: number;
  }[];
  topPieces: {
    slug: string;
    name: string;
    units: number;
    revenue: number;
  }[];
  inventoryValuation: {
    totalSkus: number;
    onHandRetailValueRwf: number;
    reservedRetailValueRwf: number;
    lowStockCount: number;
    lowStockItems: {
      sku: string;
      productName: string;
      available: number;
      threshold: number;
    }[];
    outOfStockCount: number;
    outOfStockItems: {
      sku: string;
      productName: string;
      available: number;
      threshold: number;
    }[];
    madeToOrderCount: number;
  };
  conciergeFunnel: {
    totalCustomers: number;
    atelierCommissionsTotal: number;
    atelierQuotedCount: number;
    atelierQuotedValueRwf: number;
    contactMessagesTotal: number;
    contactUnreadCount: number;
    newsletterActiveSubscribers: number;
  };
}

export default function AdminReportsPage() {
  const { dict, f, locale, formatRwf } = useI18n();
  const r = dict.admin.reports;
  const pushToast = useUiStore((s) => s.pushToast);
  const [days, setDays] = useState(90);
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<AnalyticsPayload>(
        `/api/admin/reports?days=${days}`,
      );
      setData(res);
    } catch (err) {
      pushToast({
        title: r.toastLoadError,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [days, pushToast, r.toastLoadError, dict.checkout.toastErrorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <AdminPageHeader
        eyebrow={r.eyebrow}
        title={r.title}
        description={r.desc}
        actions={
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label={r.title}
          >
            {[30, 90, 365].map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={days === d}
                onClick={() => setDays(d)}
                className={adminFilterPillClass(days === d)}
              >
                {f(r.lastDays, { days: d })}
              </button>
            ))}
          </div>
        }
      />

      {loading || !data ? (
        <div className="py-12 text-center text-[13px] text-fg-muted">
          {r.compiling}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label={r.kpiConfirmed}
              value={formatRwf(data.commerce.confirmedRevenueRwf)}
              numeric={data.commerce.confirmedRevenueRwf}
              format="rwf"
              locale={locale}
              subtext={f(r.kpiConfirmedSub, {
                count: data.commerce.confirmedOrdersCount,
                pct: data.commerce.conversionRatePercent,
              })}
              icon={<ShoppingBag size={16} aria-hidden="true" />}
              accent="forest"
            />
            <MetricCard
              label={r.kpiRequested}
              value={formatRwf(data.commerce.requestedValueRwf)}
              numeric={data.commerce.requestedValueRwf}
              format="rwf"
              locale={locale}
              subtext={f(r.kpiRequestedSub, {
                count: data.commerce.totalOrderRequests,
                days,
              })}
              icon={<BarChart3 size={16} aria-hidden="true" />}
              accent="bronze"
            />
            <MetricCard
              label={r.kpiStockValue}
              value={formatRwf(data.inventoryValuation.onHandRetailValueRwf)}
              numeric={data.inventoryValuation.onHandRetailValueRwf}
              format="rwf"
              locale={locale}
              subtext={f(r.kpiStockSub, {
                reserved: formatRwf(
                  data.inventoryValuation.reservedRetailValueRwf,
                ),
                low: data.inventoryValuation.lowStockCount,
                out: data.inventoryValuation.outOfStockCount,
              })}
              icon={<Boxes size={16} aria-hidden="true" />}
            />
            <MetricCard
              label={r.kpiAtelier}
              value={formatRwf(data.conciergeFunnel.atelierQuotedValueRwf)}
              numeric={data.conciergeFunnel.atelierQuotedValueRwf}
              format="rwf"
              locale={locale}
              subtext={f(r.kpiAtelierSub, {
                quoted: data.conciergeFunnel.atelierQuotedCount,
                total: data.conciergeFunnel.atelierCommissionsTotal,
              })}
              icon={<Compass size={16} aria-hidden="true" />}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="border border-border-default bg-bg-card p-5">
              <h2 className="text-[14px] font-semibold text-fg-primary">
                {r.pipelineBreakdown}
              </h2>
              {!data.statusBreakdown.length ? (
                <p className="mt-4 text-[12px] text-fg-muted">
                  {r.noOrdersInWindow}
                </p>
              ) : (
                <div className="mt-4 divide-y divide-border-subtle text-[12px]">
                  {(() => {
                    const maxCount = Math.max(
                      ...data.statusBreakdown.map((st) => st.count),
                      1,
                    );
                    return data.statusBreakdown.map((st) => (
                      <div
                        key={st.status}
                        className="relative flex items-center justify-between overflow-hidden py-2.5"
                      >
                        <span
                          aria-hidden="true"
                          className="grow-bar grow-bar-delayed absolute inset-y-0 left-0 bg-chart-2/20"
                          style={{
                            width: `${(st.count / maxCount) * 100}%`,
                          }}
                        />
                        <div className="relative flex items-center gap-2.5">
                          <StatusBadge status={st.status} />
                          <span className="text-fg-muted">
                            {f(dict.admin.dashboard.ordersCount, {
                              count: st.count,
                            })}
                          </span>
                        </div>
                        <span className="relative font-mono tabular-nums text-fg-primary">
                          {formatRwf(st.totalAmount)}
                        </span>
                      </div>
                    ));
                  })()}
                </div>
              )}
            </div>

            <div className="border border-border-default bg-bg-card p-5">
              <h2 className="text-[14px] font-semibold text-fg-primary">
                {r.topRequestedPieces}
              </h2>
              {!data.topPieces.length ? (
                <p className="mt-4 text-[12px] text-fg-muted">
                  {r.noPieceRankings}
                </p>
              ) : (
                <div className="mt-4 divide-y divide-border-subtle text-[12px]">
                  {(() => {
                    const maxRevenue = Math.max(
                      ...data.topPieces.map((piece) => piece.revenue),
                      1,
                    );
                    return data.topPieces.map((p) => (
                      <div
                        key={p.slug}
                        className="relative flex items-center justify-between overflow-hidden py-2.5"
                      >
                        <span
                          aria-hidden="true"
                          className="grow-bar absolute inset-y-0 left-0 bg-chart-1/20"
                          style={{
                            width: `${(p.revenue / maxRevenue) * 100}%`,
                          }}
                        />
                        <div className="relative">
                          <p className="font-medium text-fg-primary">
                            {p.name}
                          </p>
                          <p className="text-[12px] text-fg-muted">
                            {f(r.unitsRequested, { count: p.units })}
                          </p>
                        </div>
                        <span className="relative font-mono tabular-nums text-fg-primary">
                          {formatRwf(p.revenue)}
                        </span>
                      </div>
                    ));
                  })()}
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            <div className="border border-border-default bg-bg-card p-5">
              <h2 className="text-[14px] font-semibold text-fg-primary">
                {r.conciergeReach}
              </h2>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-[12px]">
                <div className="border border-border-default bg-bg-input p-3.5">
                  <dt className="text-[12px] text-fg-muted">
                    {r.crmProfiles}
                  </dt>
                  <dd className="mt-1 font-display text-2xl text-fg-primary">
                    {data.conciergeFunnel.totalCustomers}
                  </dd>
                </div>
                <div className="border border-border-default bg-bg-input p-3.5">
                  <dt className="text-[12px] text-fg-muted">
                    {r.activeNewsletter}
                  </dt>
                  <dd className="mt-1 font-display text-2xl text-fg-primary">
                    {data.conciergeFunnel.newsletterActiveSubscribers}
                  </dd>
                </div>
                <div className="border border-border-default bg-bg-input p-3.5">
                  <dt className="text-[12px] text-fg-muted">
                    {r.avgConfirmedOrder}
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-medium text-fg-primary">
                    {formatRwf(data.commerce.averageOrderValueRwf)}
                  </dd>
                </div>
                <div className="border border-border-default bg-bg-input p-3.5">
                  <dt className="text-[12px] text-fg-muted">
                    {r.estVatIncluded}
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-medium text-fg-primary">
                    {formatRwf(data.commerce.vatEstimateRwf)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="border border-border-default bg-bg-card p-5">
              <h2 className="text-[14px] font-semibold text-fg-primary">
                {dict.admin.dashboard.lowStockTitle}
              </h2>
              {!data.inventoryValuation.lowStockItems.length ? (
                <p className="mt-4 text-[12px] text-fg-muted">
                  {dict.admin.dashboard.allAboveThreshold}
                </p>
              ) : (
                <div className="mt-4 divide-y divide-border-subtle text-[12px]">
                  {data.inventoryValuation.lowStockItems.map((item) => (
                    <div
                      key={item.sku}
                      className="flex items-center justify-between py-2"
                    >
                      <div>
                        <span className="font-mono text-[12px] text-accent">
                          {item.sku}
                        </span>
                        <p className="text-fg-primary">{item.productName}</p>
                      </div>
                      <span className="font-mono text-[11.5px] text-fg-muted">
                        {item.available} (min {item.threshold})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border border-border-default bg-bg-card p-5">
              <h2 className="text-[14px] font-semibold text-fg-primary">
                {dict.product.outOfStockShort}
              </h2>
              {!data.inventoryValuation.outOfStockItems.length ? (
                <p className="mt-4 text-[12px] text-fg-muted">
                  {dict.admin.dashboard.allAboveThreshold}
                </p>
              ) : (
                <div className="mt-4 divide-y divide-border-subtle text-[12px]">
                  {data.inventoryValuation.outOfStockItems.map((item) => (
                    <div
                      key={item.sku}
                      className="flex items-center justify-between py-2"
                    >
                      <div>
                        <span className="font-mono text-[12px] text-accent">
                          {item.sku}
                        </span>
                        <p className="text-fg-primary">{item.productName}</p>
                      </div>
                      <span className="font-mono text-[11.5px] text-status-error-fg">
                        {item.available} / {item.threshold}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
