import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle, ArrowRight, Plus } from "lucide-react";
import { CountUp } from "@/components/admin/count-up";
import {
  AdminEmptyState,
  AdminPageHeader,
  adminPrimaryBtn,
  adminSecondaryBtn,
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
  const [{ dict, f, locale, formatRwf, formatDate }, data] = await Promise.all([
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

      {/* Action rail — the queues that need a person, in working order. */}
      <div className="grid grid-cols-2 border-l border-t border-border-default bg-bg-card sm:grid-cols-4">
        {visibility.orders ? (
          <Link
            href="/admin/orders"
            className="border-b border-r border-border-default px-4 py-4 transition-colors duration-150 ease-out hover:bg-bg-hover"
          >
            <p className="text-[12px] text-fg-muted">{d.stripPending}</p>
            <p className="mt-1 font-display text-[26px] font-semibold leading-none tabular-nums text-fg-primary">
              <CountUp value={metrics.pendingOrders} locale={locale} />
            </p>
          </Link>
        ) : null}
        {visibility.orders ? (
          <Link
            href="/admin/orders"
            className="border-b border-r border-border-default px-4 py-4 transition-colors duration-150 ease-out hover:bg-bg-hover"
          >
            <p className="text-[12px] text-fg-muted">{d.stripProduction}</p>
            <p className="mt-1 font-display text-[26px] font-semibold leading-none tabular-nums text-fg-primary">
              <CountUp value={metrics.inProductionOrders} locale={locale} />
            </p>
          </Link>
        ) : null}
        {visibility.inventory ? (
          <Link
            href="/admin/inventory"
            className="border-b border-r border-border-default px-4 py-4 transition-colors duration-150 ease-out hover:bg-bg-hover"
          >
            <p className="text-[12px] text-fg-muted">{d.lowStockTitle}</p>
            <p
              className={`mt-1 font-display text-[26px] font-semibold leading-none tabular-nums ${
                metrics.lowStockCount > 0
                  ? "text-status-error-fg"
                  : "text-fg-primary"
              }`}
            >
              <CountUp value={metrics.lowStockCount} locale={locale} />
            </p>
          </Link>
        ) : null}
        {visibility.enquiries ? (
          <Link
            href="/admin/enquiries/atelier"
            className="border-b border-r border-border-default px-4 py-4 transition-colors duration-150 ease-out hover:bg-bg-hover"
          >
            <p className="text-[12px] text-fg-muted">{d.stripEnquiries}</p>
            <p className="mt-1 font-display text-[26px] font-semibold leading-none tabular-nums text-fg-primary">
              <CountUp value={metrics.pendingAtelierCount} locale={locale} />
            </p>
          </Link>
        ) : null}
      </div>

      {/* Revenue in context — one band, three figures, no card grid. */}
      <div className="mt-5 flex flex-col gap-6 border-y border-border-default py-5 md:flex-row md:gap-14">
        {visibility.orders ? (
          <div>
            <p className="text-[12px] text-fg-muted">{d.kpiConfirmedValue}</p>
            <p className="mt-1.5 font-display text-[32px] font-semibold leading-none text-fg-primary">
              <CountUp value={metrics.confirmedOrderValue} format="rwf" locale={locale} />
            </p>
            <p className="mt-1.5 text-[12px] text-fg-muted">
              {d.kpiConfirmedSub}
            </p>
          </div>
        ) : null}
        {visibility.orders ? (
          <div>
            <p className="text-[12px] text-fg-muted">{d.kpiUnpaidPipeline}</p>
            <p className="mt-1.5 font-display text-[32px] font-semibold leading-none text-fg-primary">
              <CountUp value={metrics.unpaidRequestValue} format="rwf" locale={locale} />
            </p>
            <p className="mt-1.5 text-[12px] text-fg-muted">
              {f(d.kpiUnpaidSub, { count: metrics.pendingOrders })}
            </p>
          </div>
        ) : null}
        {visibility.catalog ? (
          <div>
            <p className="text-[12px] text-fg-muted">{d.kpiCatalogStock}</p>
            <p className="mt-1.5 font-display text-[32px] font-semibold leading-none text-fg-primary">
              <CountUp value={metrics.publishedProducts} locale={locale} /> /{" "}
              <CountUp value={metrics.totalProducts} locale={locale} />
            </p>
            <p className="mt-1.5 text-[12px] text-fg-muted">
              {f(d.kpiCatalogSub, {
                low: visibility.inventory ? metrics.lowStockCount : "—",
                out: visibility.inventory ? metrics.outOfStockCount : "—",
                mto: visibility.inventory ? metrics.madeToOrderCount : "—",
                clients: visibility.customers ? metrics.totalCustomers : "—",
              })}
            </p>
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
              <p className="text-[12px] text-fg-muted">{d.recentOrdersSub}</p>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-[12px] text-accent hover:underline"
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
            <>
            <ul className="divide-y divide-border-subtle sm:hidden">
              {data.recentOrders.map((ord) => (
                <li key={ord.id} className="px-5 py-3.5">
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
              <table className="w-full min-w-[720px] text-left text-[12px]">
                <thead className="border-b border-border-default bg-bg-raised/60 text-[12px] text-fg-muted">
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
                          <p className="text-[12px] text-fg-muted">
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
                      <td className="px-4 py-3 text-right text-[12px] text-fg-muted">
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
                className="text-[12px] text-accent hover:underline"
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
                      <p className="text-[12px] text-fg-muted">
                        SKU {item.sku} · {item.threshold}
                      </p>
                    </div>
                    <span className="shrink-0 border border-status-error-border bg-status-error-bg px-2.5 py-1 text-[12px] font-medium tabular-nums text-status-error-fg">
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
                className="text-[12px] text-accent hover:underline"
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
                    <p className="mt-0.5 truncate text-[12px] text-fg-muted">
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
          <p className="mt-0.5 text-[12px] text-fg-muted">{d.topPiecesSub}</p>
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
                    <p className="text-[12px] text-fg-muted">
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
          <p className="mt-0.5 text-[12px] text-fg-muted">{d.dailyActivitySub}</p>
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
                  // Confirmed vs pending, both real series: the subtitle
                  // promises the comparison and pending is where the seed
                  // data actually lives (0 confirmed would render a void).
                  const maxValue = Math.max(
                    ...data.salesTrends.map((t) =>
                      Math.max(t.confirmedValue, t.requestValue),
                    ),
                    1,
                  );
                  const pct = (value: number) =>
                    value > 0 ? Math.max((value / maxValue) * 100, 3) : 0;
                  return data.salesTrends.map((day) => (
                    <div
                      key={`bar-${day.date}`}
                      title={`${day.date} · ${formatRwf(day.requestValue)} pending · ${formatRwf(day.confirmedValue)} confirmed`}
                      className="flex min-w-0 flex-1 items-end gap-px"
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
                  ));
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
                    <span className="ml-2 text-[12px] text-fg-muted">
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
