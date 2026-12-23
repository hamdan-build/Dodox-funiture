import { count, desc, eq, inArray, like, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/server/db/client";
import {
  atelierEnquiries,
  contactMessages,
  customers,
  inventory,
  orderItems,
  orders,
  products,
} from "@/lib/server/db/schema";
import { ensureSeeded } from "@/lib/server/db/seed";
import { ForbiddenError } from "@/lib/server/errors";
import type { PermissionKey } from "@/lib/server/permissions/definitions";
import {
  availableQuantity,
  classifyStockHealth,
} from "@/lib/server/services/stock-health";

export const CONFIRMED_ORDER_STATUSES = [
  "confirmed",
  "in_production",
  "ready",
  "out_for_delivery",
  "delivered",
] as const;

export const UNPAID_PIPELINE_STATUSES = ["received", "under_review"] as const;

/**
 * Authenticated actor whose permissions scope dashboard visibility.
 * Authentication identifies WHO the user is; authorization determines WHAT
 * sections of the dashboard they may see.
 */
export interface DashboardActor {
  roles: readonly string[];
  permissions: readonly string[];
}

function actorCanSee(actor: DashboardActor, permission: PermissionKey): boolean {
  if (actor.roles.includes("super_admin")) return true;
  return actor.permissions.includes(permission);
}

export interface DashboardVisibility {
  /** Order metrics, recent orders, top pieces and sales trends (orders.read) */
  orders: boolean;
  /** Customer counts (customers.read) */
  customers: boolean;
  /** Catalogue counts (products.read) */
  catalog: boolean;
  /** Stock health & low-stock alerts (inventory.manage) */
  inventory: boolean;
  /** Atelier / contact enquiries with contact details (enquiries.manage) */
  enquiries: boolean;
}

/**
 * Returns the permission-scoped dashboard overview for an authenticated
 * staff member. Unauthorized sections are not queried at all and are
 * reported through `visibility` so the UI never renders data the actor is
 * not entitled to. Customer PII is only included for roles that hold the
 * corresponding permission.
 */
export async function getDashboardOverview(actor: DashboardActor) {
  const visibility: DashboardVisibility = {
    orders: actorCanSee(actor, "orders.read"),
    customers: actorCanSee(actor, "customers.read"),
    catalog: actorCanSee(actor, "products.read"),
    inventory: actorCanSee(actor, "inventory.manage"),
    enquiries: actorCanSee(actor, "enquiries.manage"),
  };

  if (!Object.values(visibility).some(Boolean)) {
    throw new ForbiddenError(
      "Your role does not include access to any dashboard information.",
    );
  }

  const db = await getDb();
  await ensureSeeded(db);

  const [allOrders, totalCustomersRow, allProducts, invRows] = await Promise.all(
    [
      visibility.orders
        ? db.select().from(orders).orderBy(desc(orders.createdAt))
        : Promise.resolve([]),
      visibility.customers
        ? db.select({ value: count() }).from(customers)
        : Promise.resolve([]),
      visibility.catalog
        ? db.select().from(products)
        : Promise.resolve([]),
      visibility.inventory
        ? db
            .select({
              inv: inventory,
              productName: products.name,
              productSlug: products.slug,
              availability: products.availability,
              status: products.status,
            })
            .from(inventory)
            .innerJoin(products, eq(inventory.productId, products.id))
        : Promise.resolve([]),
    ],
  );

  let confirmedOrderValue = 0;
  let unpaidRequestValue = 0;
  let pendingOrders = 0;
  let inProductionOrders = 0;
  let readyOrders = 0;

  const trendByDay = new Map<
    string,
    { date: string; confirmedValue: number; requestValue: number; orderCount: number }
  >();

  for (const ord of allOrders) {
    const isConfirmed = (CONFIRMED_ORDER_STATUSES as readonly string[]).includes(
      ord.status,
    );
    const isPipeline = (UNPAID_PIPELINE_STATUSES as readonly string[]).includes(
      ord.status,
    );

    if (isConfirmed) {
      confirmedOrderValue += ord.totalAmount;
    } else if (isPipeline) {
      unpaidRequestValue += ord.totalAmount;
      pendingOrders += 1;
    }

    if (ord.status === "in_production") {
      inProductionOrders += 1;
    }
    if (ord.status === "ready" || ord.status === "out_for_delivery") {
      readyOrders += 1;
    }

    const dayKey = ord.createdAt.slice(0, 10);
    const bucket = trendByDay.get(dayKey) ?? {
      date: dayKey,
      confirmedValue: 0,
      requestValue: 0,
      orderCount: 0,
    };
    bucket.orderCount += 1;
    if (isConfirmed) bucket.confirmedValue += ord.totalAmount;
    if (isPipeline) bucket.requestValue += ord.totalAmount;
    trendByDay.set(dayKey, bucket);
  }

  // Canonical stock-health (shared with Reports & Inventory). Alerts cover
  // low-stock and out-of-stock tracked items; made-to-order products with
  // normal zero physical stock are NEVER stock alerts.
  const classifiedRows = invRows
    .filter((row) => row.status !== "archived")
    .map((row) => ({
      row,
      stockHealth: classifyStockHealth({
        availability: row.availability,
        quantityOnHand: row.inv.quantityOnHand,
        quantityReserved: row.inv.quantityReserved,
        lowStockThreshold: row.inv.lowStockThreshold,
        tracked: true,
      }),
      available: availableQuantity(
        row.inv.quantityOnHand,
        row.inv.quantityReserved,
      ),
    }));

  const lowStockCount = classifiedRows.filter(
    (r) => r.stockHealth === "low_stock",
  ).length;
  const outOfStockCount = classifiedRows.filter(
    (r) => r.stockHealth === "out_of_stock",
  ).length;
  const madeToOrderCount = classifiedRows.filter(
    (r) => r.stockHealth === "made_to_order",
  ).length;

  const lowStockProducts = classifiedRows
    .filter(
      (r) =>
        r.stockHealth === "low_stock" || r.stockHealth === "out_of_stock",
    )
    .map(({ row, available }) => ({
      productId: row.inv.productId,
      productName: row.productName,
      productSlug: row.productSlug,
      sku: row.inv.sku,
      onHand: row.inv.quantityOnHand,
      reserved: row.inv.quantityReserved,
      available,
      threshold: row.inv.lowStockThreshold,
      availability: row.availability,
    }));

  // Top-selling / confirmed products from actual order_items
  const confirmedOrderIds = allOrders
    .filter((o) =>
      (CONFIRMED_ORDER_STATUSES as readonly string[]).includes(o.status),
    )
    .map((o) => o.id);

  let topProducts: {
    productName: string;
    productSlug: string;
    unitsOrdered: number;
    confirmedRevenue: number;
  }[] = [];

  if (confirmedOrderIds.length > 0) {
    const itemRows = await db
      .select({
        productName: orderItems.productName,
        productSlug: orderItems.productSlug,
        unitsOrdered: sql<number>`sum(${orderItems.quantity})`,
        confirmedRevenue: sql<number>`sum(${orderItems.lineTotal})`,
      })
      .from(orderItems)
      .where(inArray(orderItems.orderId, confirmedOrderIds))
      .groupBy(orderItems.productSlug, orderItems.productName)
      .orderBy(desc(sql`sum(${orderItems.lineTotal})`))
      .limit(5);

    topProducts = itemRows.map((r) => ({
      productName: r.productName,
      productSlug: r.productSlug,
      unitsOrdered: Number(r.unitsOrdered ?? 0),
      confirmedRevenue: Number(r.confirmedRevenue ?? 0),
    }));
  }

  const [recentAtelier, pendingAtelierRows, recentContacts] = await Promise.all([
    visibility.enquiries
      ? db
          .select()
          .from(atelierEnquiries)
          .orderBy(desc(atelierEnquiries.createdAt))
          .limit(5)
      : Promise.resolve([]),
    // Untouched atelier commissions ("new") — the queue a project lead works.
    visibility.enquiries
      ? db
          .select({ value: count() })
          .from(atelierEnquiries)
          .where(eq(atelierEnquiries.status, "new"))
      : Promise.resolve([]),
    visibility.enquiries
      ? db
          .select()
          .from(contactMessages)
          .orderBy(desc(contactMessages.createdAt))
          .limit(5)
      : Promise.resolve([]),
  ]);

  const recentEnquiries = [
    ...recentAtelier.map((e) => ({
      id: e.id,
      type: "atelier" as const,
      reference: e.reference,
      name: e.name,
      email: e.email,
      summary: `${e.furnitureType} · ${e.materials}`,
      status: e.status,
      createdAt: e.createdAt,
      href: "/admin/enquiries/atelier",
    })),
    ...recentContacts.map((m) => ({
      id: m.id,
      type: "contact" as const,
      reference: m.reference,
      name: m.name,
      email: m.email,
      summary: m.subject,
      status: m.status,
      createdAt: m.createdAt,
      href: "/admin/enquiries/contact",
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 6);

  const publishedProductsCount = allProducts.filter(
    (p) => p.status === "published",
  ).length;

  return {
    visibility,
    metrics: {
      confirmedOrderValue: visibility.orders ? confirmedOrderValue : 0,
      unpaidRequestValue: visibility.orders ? unpaidRequestValue : 0,
      totalOrders: visibility.orders ? allOrders.length : 0,
      pendingOrders: visibility.orders ? pendingOrders : 0,
      inProductionOrders: visibility.orders ? inProductionOrders : 0,
      readyOrders: visibility.orders ? readyOrders : 0,
      totalCustomers: totalCustomersRow[0]?.value ?? 0,
      totalProducts: allProducts.filter((p) => p.status !== "archived").length,
      publishedProducts: publishedProductsCount,
      lowStockCount,
      outOfStockCount,
      madeToOrderCount,
      pendingAtelierCount: visibility.enquiries
        ? pendingAtelierRows[0]?.value ?? 0
        : 0,
    },
    recentOrders: visibility.orders
      ? allOrders.slice(0, 8).map((o) => ({
          id: o.id,
          reference: o.reference,
          customerName: `${o.customerFirstName} ${o.customerLastName}`,
          // Customer email is PII: only surfaced to roles that also hold
          // customers.read on top of orders.read.
          customerEmail: visibility.customers ? o.customerEmail : null,
          status: o.status,
          paymentStatus: o.paymentStatus,
          totalAmount: o.totalAmount,
          itemCount: o.itemCount,
          createdAt: o.createdAt,
        }))
      : [],
    lowStockProducts: visibility.inventory ? lowStockProducts.slice(0, 8) : [],
    recentEnquiries: visibility.enquiries ? recentEnquiries : [],
    topProducts: visibility.orders ? topProducts : [],
    salesTrends: visibility.orders
      ? Array.from(trendByDay.values())
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(-14)
      : [],
  };
}

/**
 * Permission-scoped global admin search.
 *
 * - Requires at least one resource permission; otherwise 403.
 * - Only authorized resource types are queried (no cross-module leakage).
 * - Customer email/phone fields require `customers.read`.
 * - Input is trimmed, length-capped and stripped of LIKE wildcards.
 * - Each section is capped at 5 results (20 rows maximum).
 */
export async function globalAdminSearch(actor: DashboardActor, query: string) {
  const visibility = {
    orders: actorCanSee(actor, "orders.read"),
    products: actorCanSee(actor, "products.read"),
    customers: actorCanSee(actor, "customers.read"),
    enquiries: actorCanSee(actor, "enquiries.manage"),
  };
  if (!Object.values(visibility).some(Boolean)) {
    throw new ForbiddenError(
      "Your role does not include permission to run a global search.",
    );
  }

  const term = query.trim().replace(/[%_\\]/g, "").slice(0, 64);
  if (!term) {
    return { orders: [], products: [], customers: [], enquiries: [] };
  }
  const db = await getDb();
  const pattern = `%${term}%`;

  const [matchedOrders, matchedProducts, matchedCustomers, matchedAtelier] =
    await Promise.all([
      visibility.orders
        ? db
            .select({
              id: orders.id,
              reference: orders.reference,
              customerFirstName: orders.customerFirstName,
              customerLastName: orders.customerLastName,
              status: orders.status,
              totalAmount: orders.totalAmount,
            })
            .from(orders)
            .where(
              or(
                like(orders.reference, pattern),
                like(orders.customerEmail, pattern),
                like(orders.customerFirstName, pattern),
                like(orders.customerLastName, pattern),
              ),
            )
            .limit(5)
        : Promise.resolve([]),
      visibility.products
        ? db
            .select({
              id: products.id,
              name: products.name,
              slug: products.slug,
              sku: products.sku,
              basePrice: products.basePrice,
              status: products.status,
            })
            .from(products)
            .where(
              or(
                like(products.name, pattern),
                like(products.slug, pattern),
                like(products.sku, pattern),
              ),
            )
            .limit(5)
        : Promise.resolve([]),
      visibility.customers
        ? db
            .select({
              id: customers.id,
              firstName: customers.firstName,
              lastName: customers.lastName,
              email: customers.email,
              phone: customers.phone,
            })
            .from(customers)
            .where(
              or(
                like(customers.email, pattern),
                like(customers.firstName, pattern),
                like(customers.lastName, pattern),
                like(customers.phone, pattern),
              ),
            )
            .limit(5)
        : Promise.resolve([]),
      visibility.enquiries
        ? db
            .select({
              id: atelierEnquiries.id,
              reference: atelierEnquiries.reference,
              name: atelierEnquiries.name,
              furnitureType: atelierEnquiries.furnitureType,
              status: atelierEnquiries.status,
            })
            .from(atelierEnquiries)
            .where(
              or(
                like(atelierEnquiries.reference, pattern),
                like(atelierEnquiries.name, pattern),
                like(atelierEnquiries.email, pattern),
              ),
            )
            .limit(5)
        : Promise.resolve([]),
    ]);

  return {
    orders: matchedOrders,
    products: matchedProducts,
    customers: matchedCustomers,
    enquiries: matchedAtelier,
  };
}
