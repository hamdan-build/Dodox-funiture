import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  Hammer,
  Package,
  Plus,
  ShoppingBag,
  Users,
} from "lucide-react";
import {
  AdminEmptyState,
  AdminPageHeader,
  adminPrimaryBtn,
  adminSecondaryBtn,
  MetricCard,
  StatusBadge,
} from "@/components/admin/ui";
import { getServerI18n } from "@/lib/i18n/server";
import { getAuthenticatedAdmin } from "@/lib/server/auth/session";
import { getDashboardOverview } from "@/lib/server/services/dashboard.service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  const [{ dict, f, formatRwf, formatDate }, data] = await Promise.all([
    getServerI18n(),
    // Authorization: sections are scoped to this staff member's granular
    // permissions inside the service (never hidden-only in the UI).
    getDashboardOverview(admin),
  ]);
  const { metrics, visibility } = data;
  const d = dict.admin.dashboard;

  return (
    <div>
      <AdminPageHeader
        eyebrow={d.eyebrow}
        title={d.title}
        description={d.desc}
        actions={
          <>
            <Link href="/admin/orders" className={adminSecondaryBtn}>
              {d.reviewOrders}
            </Link>
            <Link href="/admin/products/new" className={adminPrimaryBtn}>
              <Plus size={13} aria-hidden="true" />
              {d.newPiece}
            </Link>
          </>
        }
      />

      {/* Primary KPI Grid — rendered only for permitted sections */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {visibility.orders ? (
          <MetricCard
            label={d.kpiConfirmedValue}
            value={formatRwf(metrics.confirmedOrderValue)}
            subtext={d.kpiConfirmedSub}
            icon={<CheckCircle2 size={16} aria-hidden="true" />}
            accent="bronze"
          />
        ) : null}
        {visibility.orders ? (
          <MetricCard
            label={d.kpiUnpaidPipeline}
            value={formatRwf(metrics.unpaidRequestValue)}
            subtext={f(d.kpiUnpaidSub, {
              count: metrics.pendingOrders,
            })}
            icon={<Clock size={16} aria-hidden="true" />}
          />
        ) : null}
        {visibility.orders ? (
          <MetricCard
            label={d.kpiTotalRequests}
            value={metrics.totalOrders}
            subtext={f(d.kpiTotalSub, {
              prod: metrics.inProductionOrders,
              ready: metrics.readyOrders,
            })}
            icon={<ShoppingBag size={16} aria-hidden="true" />}
          />
        ) : null}
        {visibility.catalog ? (
          <MetricCard
            label={d.kpiCatalogStock}
            value={`${metrics.publishedProducts} / ${metrics.totalProducts}`}
            subtext={f(d.kpiCatalogSub, {
              low: visibility.inventory ? metrics.lowStockCount : "—",
              out: visibility.inventory ? metrics.outOfStockCount : "—",
              mto: visibility.inventory ? metrics.madeToOrderCount : "—",
              clients: visibility.customers ? metrics.totalCustomers : "—",
            })}
            icon={<Package size={16} aria-hidden="true" />}
            accent={
              visibility.inventory && metrics.lowStockCount > 0
                ? "warning"
                : "default"
            }
          />
        ) : null}
      </div>

      {/* Operational Status Strip */}
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        {visibility.orders ? (
        <div className="flex items-center justify-between border border-border-default bg-bg-card px-4 py-3">
          <span className="text-[11px] text-fg-muted">{d.stripPending}</span>
          <span className="font-display text-xl tabular-nums text-fg-primary">
            {metrics.pendingOrders}
          </span>
        </div>
        ) : null}
        {visibility.orders ? (
        <div className="flex items-center justify-between border border-border-default bg-bg-card px-4 py-3">
          <span className="flex items-center gap-1.5 text-[11px] text-fg-muted">
            <Hammer size={12} className="text-accent" aria-hidden="true" />{" "}
            {d.stripProduction}
          </span>
          <span className="font-display text-xl tabular-nums text-fg-primary">
            {metrics.inProductionOrders}
          </span>
        </div>
        ) : null}
        {visibility.orders ? (
        <div className="flex items-center justify-between border border-border-default bg-bg-card px-4 py-3">
          <span className="flex items-center gap-1.5 text-[11px] text-fg-muted">
            <Boxes size={12} className="text-accent" aria-hidden="true" />{" "}
            {d.stripReady}
          </span>
          <span className="font-display text-xl tabular-nums text-fg-primary">
            {metrics.readyOrders}
          </span>
        </div>
        ) : null}
        {visibility.customers ? (
        <div className="flex items-center justify-between border border-border-default bg-bg-card px-4 py-3">
          <span className="flex items-center gap-1.5 text-[11px] text-fg-muted">
            <Users size={12} className="text-accent" aria-hidden="true" />{" "}
            {d.stripClients}
          </span>
          <span className="font-display text-xl tabular-nums text-fg-primary">
            {metrics.totalCustomers}
          </span>
        </div>
        ) : null}
      </div>

      {/* Main Two-Column Grid */}
      <div
        className={
          visibility.orders &&
          (visibility.inventory || visibility.enquiries)
            ? "mt-6 grid gap-6 xl:grid-cols-[1.45fr_1fr]"
            : visibility.orders || visibility.inventory || visibility.enquiries
              ? "mt-6"
              : ""
        }
      >
        {/* Recent Order Requests */}
        <section
          className={
            visibility.orders ? "border border-border-default bg-bg-card" : "hidden"
          }
        >
          <div className="flex items-center justify-between border-b border-border-default px-5 py-4">
            <div>
              <h2 className="font-display text-2xl text-fg-primary">
                {d.recentOrdersTitle}
              </h2>
              <p className="text-[11px] text-fg-muted">{d.recentOrdersSub}</p>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-accent hover:underline"
            >
              {d.allOrders} <ArrowRight size={11} aria-hidden="true" />
            </Link>
          </div>

          {data.recentOrders.length === 0 ? (
            <div className="p-5">
              <AdminEmptyState
                title={d.noOrdersTitle}
                description={d.noOrdersDesc}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-[12px]">
                <thead className="border-b border-border-default bg-bg-raised/60 text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  <tr>
                    <th className="px-4 py-3">{d.colReference}</th>
                    <th className="px-4 py-3">{d.colClient}</th>
                    <th className="px-4 py-3">{d.colStatus}</th>
                    <th className="px-4 py-3 text-right">{d.colAmount}</th>
                    <th className="px-4 py-3 text-right">{d.colPlaced}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {data.recentOrders.map((ord) => (
                    <tr
                      key={ord.id}
                      className="transition-colors hover:bg-bg-hover/65"
                    >
                      <td className="px-4 py-3 font-medium">
                        <Link
                          href={`/admin/orders/${ord.id}`}
                          className="text-fg-primary hover:text-accent"
                        >
                          {ord.reference}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-fg-primary">{ord.customerName}</p>
                        {ord.customerEmail ? (
                          <p className="text-[11px] text-fg-muted">
                            {ord.customerEmail}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={ord.status} />
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-fg-primary">
                        {formatRwf(ord.totalAmount)}
                      </td>
                      <td className="px-4 py-3 text-right text-[11px] text-fg-muted">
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
          )}
        </section>

        {/* Low Stock Alerts & Recent Enquiries */}
        <div
          className={
            visibility.inventory || visibility.enquiries
              ? "space-y-6"
              : "hidden"
          }
        >
          <section
            className={
              visibility.inventory
                ? "border border-border-default bg-bg-card"
                : "hidden"
            }
          >
            <div className="flex items-center justify-between border-b border-border-default px-5 py-4">
              <div className="flex items-center gap-2">
                <AlertCircle
                  size={15}
                  className="text-accent"
                  aria-hidden="true"
                />
                <h2 className="font-display text-xl text-fg-primary">
                  {d.lowStockTitle}
                </h2>
              </div>
              <Link
                href="/admin/inventory"
                className="text-[11px] uppercase tracking-[0.14em] text-accent hover:underline"
              >
                {d.manageStock}
              </Link>
            </div>
            {!visibility.inventory || data.lowStockProducts.length === 0 ? (
              <p className="p-5 text-[12px] text-fg-muted">{d.allAboveThreshold}</p>
            ) : (
              <ul className="divide-y divide-border-subtle">
                {data.lowStockProducts.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-3 px-5 py-3 text-[12px]"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${item.productId}`}
                        className="block truncate font-medium text-fg-primary hover:text-accent"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-[11px] text-fg-muted">
                        SKU {item.sku} · {item.threshold}
                      </p>
                    </div>
                    <span className="shrink-0 border border-status-error-border bg-status-error-bg px-2.5 py-1 text-[11px] font-medium tabular-nums text-status-error-fg">
                      {f(d.availShort, {
                        count: item.available,
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            className={
              visibility.enquiries
                ? "border border-border-default bg-bg-card"
                : "hidden"
            }
          >
            <div className="flex items-center justify-between border-b border-border-default px-5 py-4">
              <h2 className="font-display text-xl text-fg-primary">
                {d.recentEnquiriesTitle}
              </h2>
              <Link
                href="/admin/enquiries/atelier"
                className="text-[11px] uppercase tracking-[0.14em] text-accent hover:underline"
              >
                {d.openInbox}
              </Link>
            </div>
            {!visibility.enquiries || data.recentEnquiries.length === 0 ? (
              <p className="p-5 text-[12px] text-fg-muted">{d.noEnquiries}</p>
            ) : (
              <ul className="divide-y divide-border-subtle">
                {data.recentEnquiries.map((enq) => (
                  <li key={enq.id} className="px-5 py-3 text-[12px]">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={enq.href}
                        className="font-medium text-fg-primary hover:text-accent"
                      >
                        {enq.name} ·{" "}
                        <span className="text-fg-muted">{enq.reference}</span>
                      </Link>
                      <StatusBadge status={enq.status} />
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-fg-muted">
                      {enq.type === "atelier" ? d.atelierPrefix : d.contactPrefix}
                      {enq.summary}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {/* Top Confirmed Pieces & Period Activity */}
      <div
        className={
          visibility.orders ? "mt-6 grid gap-6 lg:grid-cols-2" : "hidden"
        }
      >
        <section
          className={
            visibility.orders
              ? "border border-border-default bg-bg-card p-5"
              : "hidden"
          }
        >
          <h2 className="font-display text-xl text-fg-primary">
            {d.topPiecesTitle}
          </h2>
          <p className="mt-0.5 text-[11px] text-fg-muted">{d.topPiecesSub}</p>
          {data.topProducts.length === 0 ? (
            <p className="mt-5 text-[12px] text-fg-muted">
              {d.noConfirmedOrders}{" "}
              <Link href="/admin/orders" className="text-accent underline">
                {d.orderManagementLink}
              </Link>{" "}
              {d.toPopulateRankings}
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border-subtle">
              {data.topProducts.map((tp) => (
                <li
                  key={tp.productSlug}
                  className="flex items-center justify-between py-2.5 text-[12px]"
                >
                  <div>
                    <p className="font-medium text-fg-primary">
                      {tp.productName}
                    </p>
                    <p className="text-[11px] text-fg-muted">
                      {f(d.unitsConfirmed, {
                        count: tp.unitsOrdered,
                      })}
                    </p>
                  </div>
                  <span className="font-medium tabular-nums text-fg-primary">
                    {formatRwf(tp.confirmedRevenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          className={
            visibility.orders
              ? "border border-border-default bg-bg-card p-5"
              : "hidden"
          }
        >
          <h2 className="font-display text-xl text-fg-primary">
            {d.dailyActivityTitle}
          </h2>
          <p className="mt-0.5 text-[11px] text-fg-muted">{d.dailyActivitySub}</p>
          {data.salesTrends.length === 0 ? (
            <p className="mt-5 text-[12px] text-fg-muted">{d.noTrendsYet}</p>
          ) : (
            <>
              <div
                className="mt-5 flex h-36 items-end gap-1.5 border-b border-border-subtle pb-px"
                role="img"
                aria-label={d.dailyActivityTitle}
              >
                {(() => {
                  const maxValue = Math.max(
                    ...data.salesTrends.map((t) => t.confirmedValue),
                    1,
                  );
                  return data.salesTrends.map((day) => {
                    const heightPct =
                      day.confirmedValue > 0
                        ? Math.max((day.confirmedValue / maxValue) * 100, 3)
                        : 0;
                    return (
                      <div
                        key={`bar-${day.date}`}
                        title={`${day.date} · ${formatRwf(day.confirmedValue)}`}
                        className="min-w-0 flex-1 bg-chart-1"
                        style={{ height: `${heightPct}%` }}
                      />
                    );
                  });
                })()}
              </div>
              <div className="mt-4 space-y-2.5">
              {data.salesTrends.map((day) => (
                <div
                  key={day.date}
                  className="flex items-center justify-between border-b border-border-subtle pb-2 text-[12px]"
                >
                  <span className="tabular-nums text-fg-primary">
                    {day.date}
                  </span>
                  <span className="text-fg-muted">
                    {f(d.ordersCount, {
                      count: day.orderCount,
                    })}
                  </span>
                  <div className="text-right tabular-nums">
                    <span className="font-medium text-fg-primary">
                      {formatRwf(day.confirmedValue)} {d.confirmedShort}
                    </span>
                    <span className="ml-2 text-[11px] text-fg-muted">
                      ({formatRwf(day.requestValue)} {d.pendingShort})
                    </span>
                  </div>
                </div>
              ))}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
