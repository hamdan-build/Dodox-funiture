import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Boxes,
  ChevronRight,
  Clock3,
  PackageSearch,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { CountUp } from "@/components/admin/count-up";
import {
  AdminEmptyState,
  adminPrimaryBtn,
  adminSecondaryBtn,
  MetricCard,
  StatusBadge,
} from "@/components/admin/ui";
import { translateRole } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import { getAuthenticatedAdmin } from "@/lib/server/auth/session";
import { getDashboardOverview } from "@/lib/server/services/dashboard.service";

export const dynamic = "force-dynamic";

/** Reference KPI delta chip — only rendered when a real prior period exists. */
function DeltaChip({ percent }: { percent: number }) {
  const positive = percent >= 0;
  return (
    <span
      className={
        "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-medium tabular-nums " +
        (positive
          ? "bg-status-success-bg text-status-success-fg"
          : "bg-status-error-bg text-status-error-fg")
      }
    >
      {positive ? (
        <ArrowUpRight size={11} aria-hidden="true" />
      ) : (
        <ArrowDownRight size={11} aria-hidden="true" />
      )}
      {positive && percent > 0 ? "+" : ""}
      {percent}%
    </span>
  );
}

/** Compact card shell — every dashboard block uses the same header rhythm. */
function Panel({
  title,
  subtitle,
  action,
  children,
  className = "",
  tone = "default",
  revealDelayMs,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  tone?: "default" | "warning";
  revealDelayMs?: number;
}) {
  return (
    <section
      className={
        "border bg-bg-card " +
        (tone === "warning"
          ? "border-status-warning-border"
          : "border-border-default") +
        " " +
        className
      }
      data-reveal={revealDelayMs === undefined ? undefined : ""}
      style={
        revealDelayMs === undefined
          ? undefined
          : ({ "--reveal-delay": `${revealDelayMs}ms` } as React.CSSProperties)
      }
    >
      <div className="flex items-start justify-between gap-3 border-b border-border-default px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-[14px] font-semibold leading-tight text-fg-primary">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-0.5 text-[12px] leading-snug text-fg-muted">
              {subtitle}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

export default async function AdminDashboardPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  const [{ dict, f, locale, formatRwf, formatDate }, data] = await Promise.all([
    getServerI18n(),
    // Authorization: sections are scoped to this staff member's granular
    // permissions inside the service (never hidden-only in the UI).
    getDashboardOverview(admin),
  ]);
  const { metrics, visibility } = data;
  const d = dict.admin.dashboard;

  // Greeting + meta line, mirroring the reference dashboard header.
  const kigaliHour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hour12: false,
      timeZone: "Africa/Kigali",
    }).format(new Date()),
  );
  const greeting =
    kigaliHour < 12
      ? d.greetingMorning
      : kigaliHour < 18
        ? d.greetingAfternoon
        : d.greetingEvening;
  const roleLabel = admin.roles[0]
    ? translateRole(dict, admin.roles[0])
    : dict.admin.shell.subtitle;
  const metaLine = f(d.greetingMeta, {
    role: roleLabel,
    date: formatDate(new Date().toISOString(), {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  });

  // The service only returns days that actually had activity. The reference
  // chart is a continuous 14-day frame, so pad the window to 14 dated slots —
  // missing days are true zeros, never estimated values.
  const trendByDate = new Map(
    data.salesTrends.map((day) => [day.date, day] as const),
  );
  const today = new Date();
  const series = Array.from({ length: 14 }, (_, index) => {
    const day = new Date(today);
    day.setDate(today.getDate() - (13 - index));
    const key = day.toISOString().slice(0, 10);
    return (
      trendByDate.get(key) ?? {
        date: key,
        confirmedValue: 0,
        requestValue: 0,
        orderCount: 0,
      }
    );
  });
  const windowHasActivity = series.some((day) => day.orderCount > 0);

  // Real period-over-period movement: last 7 days vs the 7 before, both from
  // the same 14-day frame the chart renders. No prior value → no chip.
  const confirmedLast7 = series
    .slice(-7)
    .reduce((sum, day) => sum + day.confirmedValue, 0);
  const confirmedPrev7 = series
    .slice(-14, -7)
    .reduce((sum, day) => sum + day.confirmedValue, 0);
  const confirmedDelta =
    confirmedPrev7 > 0
      ? Math.round(((confirmedLast7 - confirmedPrev7) / confirmedPrev7) * 100)
      : null;
  const maxTopUnits = Math.max(
    ...data.topProducts.map((piece) => piece.unitsOrdered),
    1,
  );

  const attentionRows = [
    visibility.orders
      ? {
          key: "pending",
          label: d.stripPending,
          href: "/admin/orders",
          count: metrics.pendingOrders,
        }
      : null,
    visibility.orders
      ? {
          key: "production",
          label: d.stripProduction,
          href: "/admin/orders",
          count: metrics.inProductionOrders,
        }
      : null,
    visibility.orders
      ? {
          key: "ready",
          label: d.stripReady,
          href: "/admin/orders",
          count: metrics.readyOrders,
        }
      : null,
    visibility.inventory
      ? {
          key: "stock",
          label: d.lowStockTitle,
          href: "/admin/inventory",
          count: metrics.lowStockCount,
        }
      : null,
    visibility.enquiries
      ? {
          key: "enquiries",
          label: d.stripEnquiries,
          href: "/admin/enquiries/atelier",
          count: metrics.pendingAtelierCount,
        }
      : null,
  ].filter((row): row is NonNullable<typeof row> => row !== null);

  return (
    <div className="space-y-5">
      {/* Greeting + page meta, then the two primary actions. */}
      <div className="flex flex-col gap-3 border-b border-border-default pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-[24px] leading-tight text-fg-primary sm:text-[27px]">
            {greeting}, {admin.firstName}
          </h1>
          <p className="mt-1 text-[13px] text-fg-muted">{metaLine}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/orders" className={adminSecondaryBtn}>
            {d.reviewOrders}
          </Link>
          <Link href="/admin/products/new" className={adminPrimaryBtn}>
            <Plus size={13} aria-hidden="true" />
            {d.newPiece}
          </Link>
        </div>
      </div>

      {/* KPI row — icon chip + figure + real delta/subtext. */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {visibility.orders ? (
          <MetricCard
            label={d.kpiConfirmedValue}
            numeric={metrics.confirmedOrderValue}
            format="rwf"
            locale={locale}
            icon={<Banknote size={15} aria-hidden="true" />}
            accent="forest"
            revealDelayMs={0}
            delta={
              confirmedDelta !== null ? (
                <DeltaChip percent={confirmedDelta} />
              ) : undefined
            }
            subtext={
              confirmedDelta !== null ? d.deltaVsPrev : d.kpiConfirmedSub
            }
          />
        ) : null}
        {visibility.orders ? (
          <MetricCard
            label={d.kpiUnpaidPipeline}
            numeric={metrics.unpaidRequestValue}
            format="rwf"
            locale={locale}
            icon={<Clock3 size={15} aria-hidden="true" />}
            accent="warning"
            revealDelayMs={45}
            subtext={f(d.kpiUnpaidSub, { count: metrics.pendingOrders })}
          />
        ) : null}
        {visibility.orders ? (
          <MetricCard
            label={d.kpiTotalRequests}
            numeric={metrics.totalOrders}
            locale={locale}
            icon={<ShoppingBag size={15} aria-hidden="true" />}
            revealDelayMs={90}
            subtext={f(d.kpiTotalSub, {
              prod: metrics.inProductionOrders,
              ready: metrics.readyOrders,
            })}
          />
        ) : null}
        {visibility.catalog ? (
          <MetricCard
            label={d.kpiCatalogStock}
            value={
              <span className="tabular-nums">
                <CountUp value={metrics.publishedProducts} locale={locale} />
                <span className="text-fg-muted"> / </span>
                <CountUp value={metrics.totalProducts} locale={locale} />
              </span>
            }
            icon={<Boxes size={15} aria-hidden="true" />}
            accent="bronze"
            revealDelayMs={135}
            subtext={f(d.kpiCatalogSub, {
              low: visibility.inventory ? metrics.lowStockCount : "—",
              out: visibility.inventory ? metrics.outOfStockCount : "—",
              mto: visibility.inventory ? metrics.madeToOrderCount : "—",
              clients: visibility.customers ? metrics.totalCustomers : "—",
            })}
          />
        ) : null}
      </div>

      {/* Main analytical column + operational rail. */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          {/* Revenue trend — confirmed vs pending, both real series. */}
          <Panel
            title={d.revenueTrendTitle}
            subtitle={d.revenueTrendSub}
            className={visibility.orders ? "" : "hidden"}
            revealDelayMs={90}
            action={
              <div className="flex items-center gap-3 text-[11px] text-fg-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-[2px] bg-chart-2/60"
                  />
                  {d.legendPending}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-[2px] bg-chart-1"
                  />
                  {d.legendConfirmed}
                </span>
              </div>
            }
          >
            {!windowHasActivity ? (
              <p className="px-4 py-6 text-[12px] text-fg-muted">
                {d.noTrendsYet}
              </p>
            ) : (
              <div className="px-4 pb-4 pt-4">
                {(() => {
                  const maxValue = Math.max(
                    ...series.map((t) =>
                      Math.max(t.confirmedValue, t.requestValue),
                    ),
                    1,
                  );
                  const pct = (value: number) =>
                    value > 0 ? Math.max((value / maxValue) * 100, 3) : 0;
                  return (
                    <div
                      className="flex h-40 items-stretch gap-1.5 border-b border-border-subtle pb-px"
                      role="img"
                      aria-label={d.revenueTrendTitle}
                    >
                      {series.map((day) => (
                        <div
                          key={`bar-${day.date}`}
                          title={`${day.date} · ${formatRwf(day.requestValue)} ${d.legendPending} · ${formatRwf(day.confirmedValue)} ${d.legendConfirmed}`}
                          className="flex h-full min-w-0 flex-1 items-end gap-px"
                        >
                          <div
                            className="grow-bar min-h-0 flex-1 bg-chart-2/60"
                            style={{ height: `${pct(day.requestValue)}%` }}
                          />
                          <div
                            className="grow-bar grow-bar-delayed min-h-0 flex-1 bg-chart-1"
                            style={{ height: `${pct(day.confirmedValue)}%` }}
                          />
                        </div>
                      ))}
                    </div>
                  );
                })()}
                <details className="group mt-3">
                  <summary className="cursor-pointer list-none text-[12px] font-medium text-accent hover:underline">
                    {d.dailyActivityTitle}
                  </summary>
                  <div className="mt-2 divide-y divide-border-subtle">
                    {series.map((day) => (
                      <div
                        key={day.date}
                        className="flex items-center justify-between gap-3 py-1.5 text-[12px]"
                      >
                        <span className="tabular-nums text-fg-primary">
                          {day.date}
                        </span>
                        <span className="text-fg-muted">
                          {f(d.ordersCount, { count: day.orderCount })}
                        </span>
                        <span className="text-right tabular-nums">
                          <span className="font-medium text-fg-primary">
                            {formatRwf(day.confirmedValue)} {d.confirmedShort}
                          </span>
                          <span className="ml-2 text-fg-muted">
                            ({formatRwf(day.requestValue)} {d.pendingShort})
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </details>
              </div>
            )}
          </Panel>

          {/* Recent order requests. */}
          <Panel
            title={d.recentOrdersTitle}
            subtitle={d.recentOrdersSub}
            className={visibility.orders ? "" : "hidden"}
            revealDelayMs={135}
            action={
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1 text-[12px] text-accent hover:underline"
              >
                {d.allOrders} <ArrowRight size={11} aria-hidden="true" />
              </Link>
            }
          >
            {data.recentOrders.length === 0 ? (
              <div className="p-4">
                <AdminEmptyState
                  title={d.noOrdersTitle}
                  description={d.noOrdersDesc}
                />
              </div>
            ) : (
              <>
                <ul className="divide-y divide-border-subtle sm:hidden">
                  {data.recentOrders.map((ord) => (
                    <li key={ord.id} className="px-4 py-3">
                      <div className="flex items-center justify-between gap-3">
                        <Link
                          href={`/admin/orders/${ord.id}`}
                          className="font-medium text-fg-primary hover:text-accent"
                        >
                          {ord.reference}
                        </Link>
                        <StatusBadge status={ord.status} />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between gap-3 text-[12px]">
                        <span className="truncate text-fg-muted">
                          {ord.customerName}
                        </span>
                        <span className="shrink-0 font-medium tabular-nums text-fg-primary">
                          {formatRwf(ord.totalAmount)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12px] text-fg-muted">
                        {formatDate(ord.createdAt, {
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full min-w-[640px] text-left text-[12px]">
                    <thead className="border-b border-border-default bg-bg-raised/60 text-[11px] uppercase tracking-[0.08em] text-fg-muted">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">
                          {d.colReference}
                        </th>
                        <th className="px-4 py-2.5 font-medium">{d.colClient}</th>
                        <th className="px-4 py-2.5 font-medium">{d.colStatus}</th>
                        <th className="px-4 py-2.5 text-right font-medium">
                          {d.colAmount}
                        </th>
                        <th className="px-4 py-2.5 text-right font-medium">
                          {d.colPlaced}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {data.recentOrders.map((ord) => (
                        <tr
                          key={ord.id}
                          className="transition-colors hover:bg-bg-hover/65"
                        >
                          <td className="px-4 py-2.5 font-medium">
                            <Link
                              href={`/admin/orders/${ord.id}`}
                              className="text-fg-primary hover:text-accent"
                            >
                              {ord.reference}
                            </Link>
                          </td>
                          <td className="px-4 py-2.5">
                            <p className="text-fg-primary">{ord.customerName}</p>
                            {ord.customerEmail ? (
                              <p className="text-[11.5px] text-fg-muted">
                                {ord.customerEmail}
                              </p>
                            ) : null}
                          </td>
                          <td className="px-4 py-2.5">
                            <StatusBadge status={ord.status} />
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums text-fg-primary">
                            {formatRwf(ord.totalAmount)}
                          </td>
                          <td className="px-4 py-2.5 text-right text-[11.5px] text-fg-muted">
                            {formatDate(ord.createdAt, {
                              day: "numeric",
                              month: "short",
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Panel>

          {/* Recent enquiries — kept beside the order flow it feeds. */}
          <Panel
            title={d.recentEnquiriesTitle}
            className={visibility.enquiries ? "" : "hidden"}
            revealDelayMs={180}
            action={
              <Link
                href="/admin/enquiries/atelier"
                className="inline-flex items-center gap-1 text-[12px] text-accent hover:underline"
              >
                {d.openInbox} <ArrowRight size={11} aria-hidden="true" />
              </Link>
            }
          >
            {data.recentEnquiries.length === 0 ? (
              <p className="px-4 py-4 text-[12px] text-fg-muted">
                {d.noEnquiries}
              </p>
            ) : (
              <ul className="divide-y divide-border-subtle">
                {data.recentEnquiries.map((enq) => (
                  <li key={enq.id} className="px-4 py-2.5 text-[12px]">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={enq.href}
                        className="truncate font-medium text-fg-primary hover:text-accent"
                      >
                        {enq.name} ·{" "}
                        <span className="text-fg-muted">{enq.reference}</span>
                      </Link>
                      <StatusBadge status={enq.status} />
                    </div>
                    <p className="mt-0.5 truncate text-[11.5px] text-fg-muted">
                      {enq.type === "atelier" ? d.atelierPrefix : d.contactPrefix}
                      {enq.summary}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        {/* Right rail: stock insight, queue volumes, ranked pieces. */}
        <div className="space-y-5">
          <Panel
            tone="warning"
            title={d.stockInsightTitle}
            subtitle={dict.admin.overview.kpiStockSub}
            className={visibility.inventory ? "" : "hidden"}
            revealDelayMs={120}
            action={
              <Link
                href="/admin/inventory"
                className="inline-flex items-center gap-1 text-[12px] text-accent hover:underline"
              >
                {d.manageStock} <ArrowRight size={11} aria-hidden="true" />
              </Link>
            }
          >
            {data.lowStockProducts.length === 0 ? (
              <p className="px-4 py-4 text-[12px] text-fg-muted">
                {d.allAboveThreshold}
              </p>
            ) : (
              <ul className="divide-y divide-border-subtle">
                {data.lowStockProducts.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 text-[12px]"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${item.productId}`}
                        className="block truncate font-medium text-fg-primary hover:text-accent"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-[11.5px] text-fg-muted">
                        SKU {item.sku} · {item.threshold}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-status-error-border bg-status-error-bg px-2 py-0.5 text-[11px] font-medium tabular-nums text-status-error-fg">
                      {f(d.availShort, { count: item.available })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {attentionRows.length > 0 ? (
            <Panel
              title={d.needsAttentionTitle}
              subtitle={d.needsAttentionSub}
              revealDelayMs={165}
            >
              <ul className="divide-y divide-border-subtle">
                {attentionRows.map((row) => (
                  <li key={row.key}>
                    <Link
                      href={row.href}
                      className="flex items-center gap-3 px-4 py-2.5 text-[12px] transition-colors hover:bg-bg-hover"
                    >
                      <span className="min-w-0 flex-1 truncate text-fg-primary">
                        {row.label}
                      </span>
                      <span className="shrink-0 rounded-full bg-bg-raised px-2 py-0.5 font-medium tabular-nums text-fg-primary">
                        {row.count}
                      </span>
                      <ChevronRight
                        size={12}
                        className="shrink-0 text-fg-muted"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}

          <Panel
            title={d.topPiecesTitle}
            subtitle={d.topProductsRailSub}
            className={visibility.orders ? "" : "hidden"}
            revealDelayMs={210}
          >
            {data.topProducts.length === 0 ? (
              <p className="px-4 py-4 text-[12px] text-fg-muted">
                <PackageSearch
                  size={13}
                  className="mr-1.5 inline align-[-2px]"
                  aria-hidden="true"
                />
                {d.noConfirmedOrders}{" "}
                <Link href="/admin/orders" className="text-accent underline">
                  {d.orderManagementLink}
                </Link>{" "}
                {d.toPopulateRankings}
              </p>
            ) : (
              <ul className="divide-y divide-border-subtle">
                {data.topProducts.map((tp) => (
                  <li key={tp.productSlug} className="px-4 py-2.5 text-[12px]">
                    <div className="flex items-center justify-between gap-3">
                      <p className="min-w-0 truncate font-medium text-fg-primary">
                        {tp.productName}
                      </p>
                      <span className="shrink-0 font-medium tabular-nums text-fg-primary">
                        {formatRwf(tp.confirmedRevenue)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div
                        className="h-1 flex-1 overflow-hidden rounded-full bg-bg-raised"
                        aria-hidden="true"
                      >
                        <div
                          className="h-full rounded-full bg-chart-1"
                          style={{
                            width: `${Math.max(
                              (tp.unitsOrdered / maxTopUnits) * 100,
                              4,
                            )}%`,
                          }}
                        />
                      </div>
                      <span className="shrink-0 text-[11.5px] text-fg-muted">
                        {f(d.unitsConfirmed, { count: tp.unitsOrdered })}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
