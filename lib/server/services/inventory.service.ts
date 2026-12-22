import { and, desc, eq, ne, sql } from "drizzle-orm";
import { getDb, type DbClient } from "@/lib/server/db/client";

type DbBatchArg = Parameters<DbClient["batch"]>[0];
type DbBatchItem = DbBatchArg[number];
import { ensureSeeded } from "@/lib/server/db/seed";
import {
  inventory,
  inventoryMovements,
  products,
  purchaseOrders,
  stockAdjustments,
  suppliers,
  users,
} from "@/lib/server/db/schema";
import { NotFoundError, ValidationError } from "@/lib/server/errors";
import { generateId, nowIso, slugify } from "@/lib/server/ids";
import {
  sanitizeMultilineText,
  sanitizeText,
} from "@/lib/server/security/sanitize";
import { recordActivityLog } from "@/lib/server/services/audit.service";
import {
  availableQuantity,
  classifyStockHealth,
} from "@/lib/server/services/stock-health";

async function resolveValidActorId(
  db: DbClient,
  actorUserId?: string | null,
): Promise<string | null> {
  if (!actorUserId) return null;
  const rows = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, actorUserId))
    .limit(1);
  return rows[0]?.id ?? null;
}

export async function listAdminInventory(params: {
  query?: string;
  filter?: string;
}) {
  const db = await getDb();
  await ensureSeeded(db);
  const invRows = await db
    .select({
      id: inventory.id,
      productId: inventory.productId,
      variantId: inventory.variantId,
      sku: inventory.sku,
      quantityOnHand: inventory.quantityOnHand,
      quantityReserved: inventory.quantityReserved,
      lowStockThreshold: inventory.lowStockThreshold,
      allowBackorder: inventory.allowBackorder,
      warehouseLocation: inventory.warehouseLocation,
      updatedAt: inventory.updatedAt,
      productName: products.name,
      productSlug: products.slug,
      productCategory: products.categoryId,
      productAvailability: products.availability,
      productPrice: products.basePrice,
    })
    .from(inventory)
    .innerJoin(products, eq(inventory.productId, products.id))
    // Business rule: archived products are excluded from stock-health views
    // and aggregates in EVERY module (inventory, dashboard, reports), so the
    // three modules always agree. Their rows remain intact in the database
    // and reappear everywhere if the product is un-archived.
    .where(ne(products.status, "archived"))
    .orderBy(products.name);

  const q = params.query?.trim().toLowerCase() ?? "";
  const filter = params.filter?.trim() ?? "all";

  // Canonical classification — identical rules to Dashboard and Reports.
  const enriched = invRows.map((row) => {
    const available = availableQuantity(
      row.quantityOnHand,
      row.quantityReserved,
    );
    const stockHealth = classifyStockHealth({
      availability: row.productAvailability,
      quantityOnHand: row.quantityOnHand,
      quantityReserved: row.quantityReserved,
      lowStockThreshold: row.lowStockThreshold,
      tracked: true,
    });
    return {
      ...row,
      available,
      stockHealth,
    };
  });

  const filtered = enriched.filter((item) => {
    if (filter === "low" && item.stockHealth !== "low_stock") return false;
    if (filter === "out" && item.stockHealth !== "out_of_stock") return false;
    if (filter === "reserved" && item.quantityReserved <= 0) return false;
    if (q) {
      return (
        item.sku.toLowerCase().includes(q) ||
        item.productName.toLowerCase().includes(q) ||
        item.warehouseLocation.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const movementRows = await db
    .select({
      id: inventoryMovements.id,
      inventoryId: inventoryMovements.inventoryId,
      productId: inventoryMovements.productId,
      movementType: inventoryMovements.movementType,
      quantityDelta: inventoryMovements.quantityDelta,
      previousOnHand: inventoryMovements.previousOnHand,
      newOnHand: inventoryMovements.newOnHand,
      previousReserved: inventoryMovements.previousReserved,
      newReserved: inventoryMovements.newReserved,
      referenceType: inventoryMovements.referenceType,
      referenceId: inventoryMovements.referenceId,
      reason: inventoryMovements.reason,
      createdAt: inventoryMovements.createdAt,
      productName: products.name,
      sku: inventory.sku,
      actorEmail: users.email,
    })
    .from(inventoryMovements)
    .innerJoin(inventory, eq(inventoryMovements.inventoryId, inventory.id))
    .innerJoin(products, eq(inventoryMovements.productId, products.id))
    .leftJoin(users, eq(inventoryMovements.actorUserId, users.id))
    .orderBy(desc(inventoryMovements.createdAt))
    .limit(40);

  const supplierRows = await db
    .select()
    .from(suppliers)
    .orderBy(suppliers.name);

  const poRows = await db
    .select({
      id: purchaseOrders.id,
      poNumber: purchaseOrders.poNumber,
      supplierId: purchaseOrders.supplierId,
      supplierName: suppliers.name,
      status: purchaseOrders.status,
      currency: purchaseOrders.currency,
      totalAmount: purchaseOrders.totalAmount,
      expectedAt: purchaseOrders.expectedAt,
      receivedAt: purchaseOrders.receivedAt,
      itemsJson: purchaseOrders.itemsJson,
      notes: purchaseOrders.notes,
      createdAt: purchaseOrders.createdAt,
    })
    .from(purchaseOrders)
    .innerJoin(suppliers, eq(purchaseOrders.supplierId, suppliers.id))
    .orderBy(desc(purchaseOrders.createdAt))
    .limit(30);

  const summary = {
    totalSkus: enriched.length,
    lowStockCount: enriched.filter((i) => i.stockHealth === "low_stock").length,
    outOfStockCount: enriched.filter((i) => i.stockHealth === "out_of_stock")
      .length,
    madeToOrderCount: enriched.filter(
      (i) => i.stockHealth === "made_to_order",
    ).length,
    totalOnHand: enriched.reduce((sum, i) => sum + i.quantityOnHand, 0),
    totalReserved: enriched.reduce((sum, i) => sum + i.quantityReserved, 0),
  };

  return {
    summary,
    items: filtered,
    movements: movementRows,
    suppliers: supplierRows,
    purchaseOrders: poRows.map((po) => ({
      ...po,
      items: (() => {
        try {
          return JSON.parse(po.itemsJson) as {
            inventoryId: string;
            sku: string;
            productName: string;
            quantity: number;
            unitCost: number;
          }[];
        } catch {
          return [];
        }
      })(),
    })),
  };
}

export async function adjustInventoryStock(params: {
  inventoryId: string;
  quantityChange: number;
  adjustmentType:
    | "restock"
    | "audit_correction"
    | "showroom_transfer"
    | "damage_writeoff"
    | "settings_only";
  reason: string;
  notes?: string | null;
  lowStockThreshold?: number;
  allowBackorder?: boolean;
  warehouseLocation?: string;
  actorUserId?: string | null;
  actorEmail?: string | null;
}) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(inventory)
    .where(eq(inventory.id, params.inventoryId))
    .limit(1);
  const inv = rows[0];
  if (!inv) {
    throw new NotFoundError("Inventory record not found.");
  }

  const delta = Math.trunc(params.quantityChange || 0);
  const newOnHand = inv.quantityOnHand + delta;
  if (newOnHand < 0) {
    throw new ValidationError(
      `Cannot reduce on-hand stock below 0 (currently ${inv.quantityOnHand}).`,
    );
  }

  const reason = sanitizeText(params.reason);
  if (delta !== 0 && reason.length < 3) {
    throw new ValidationError("Please provide a brief reason for the stock adjustment.");
  }

  const now = nowIso();
  const actorId = await resolveValidActorId(db, params.actorUserId);
  const nextThreshold =
    params.lowStockThreshold !== undefined
      ? Math.max(0, Math.trunc(params.lowStockThreshold))
      : inv.lowStockThreshold;
  const nextAllowBackorder =
    params.allowBackorder !== undefined
      ? params.allowBackorder
      : inv.allowBackorder;
  const nextLocation = params.warehouseLocation
    ? sanitizeText(params.warehouseLocation)
    : inv.warehouseLocation;

  // SINGLE TRANSACTION — the stock update and its ledger rows commit (or
  // roll back) together in one db.batch(). Every statement carries the SAME
  // guard: the row still holds the value read above AND the result of the
  // adjustment stays non-negative. A concurrent change makes the guard false
  // so nothing is written; a statement failure aborts the whole transaction.
  const guard = and(
    eq(inventory.id, inv.id),
    sql`quantity_on_hand = ${inv.quantityOnHand}`,
    sql`quantity_on_hand + ${delta} >= 0`,
  );

  let adjustmentReference: string | null = null;
  const statements: DbBatchItem[] = [];

  if (delta !== 0) {
    const dateStamp = now.slice(0, 10).replace(/-/g, "");
    const suffix = Math.floor(1000 + Math.random() * 9000);
    adjustmentReference = `ADJ-${dateStamp}-${suffix}`;

    // Ledger rows are conditional on the same pre-state guard, so they exist
    // if and only if the stock update below applies.
    statements.push(
      db
        .insert(stockAdjustments)
        .select(
          db
            .select({
      id: sql`${generateId("sadj")}`.as("id"),
      adjustmentReference: sql`${adjustmentReference}`.as("adjustmentReference"),
      inventoryId: sql`${inv.id}`.as("inventoryId"),
      productId: sql`${inv.productId}`.as("productId"),
      variantId: sql`${inv.variantId}`.as("variantId"),
      adjustmentType: sql`${params.adjustmentType}`.as("adjustmentType"),
      quantityBefore: sql`${inv.quantityOnHand}`.as("quantityBefore"),
      quantityChange: sql`${delta}`.as("quantityChange"),
      quantityAfter: sql`${newOnHand}`.as("quantityAfter"),
      reason: sql`${reason}`.as("reason"),
      notes: sql`${params.notes ? sanitizeMultilineText(params.notes) : null}`.as("notes"),
      createdByUserId: sql`${actorId}`.as("createdByUserId"),
      createdAt: sql`${now}`.as("createdAt"),
            })
            .from(inventory)
            .where(guard)
            .limit(1),
        ),
    );
    statements.push(
      db
        .insert(inventoryMovements)
        .select(
          db
            .select({
      id: sql`${generateId("imov")}`.as("id"),
      inventoryId: sql`${inv.id}`.as("inventoryId"),
      productId: sql`${inv.productId}`.as("productId"),
      variantId: sql`${inv.variantId}`.as("variantId"),
      movementType: sql`${params.adjustmentType}`.as("movementType"),
      quantityDelta: sql`${delta}`.as("quantityDelta"),
      previousOnHand: sql`${inv.quantityOnHand}`.as("previousOnHand"),
      newOnHand: sql`${newOnHand}`.as("newOnHand"),
      previousReserved: sql`${inv.quantityReserved}`.as("previousReserved"),
      newReserved: sql`${inv.quantityReserved}`.as("newReserved"),
      referenceType: sql`${"stock_adjustment"}`.as("referenceType"),
      referenceId: sql`${adjustmentReference}`.as("referenceId"),
      reason: sql`${reason}`.as("reason"),
      actorUserId: sql`${actorId}`.as("actorUserId"),
      createdAt: sql`${now}`.as("createdAt"),
            })
            .from(inventory)
            .where(guard)
            .limit(1),
        ),
    );
  }

  // The stock update runs LAST — detection below reads its change count.
  statements.push(
    db
      .update(inventory)
      .set({
        quantityOnHand: newOnHand,
        lowStockThreshold: nextThreshold,
        allowBackorder: nextAllowBackorder,
        warehouseLocation: nextLocation,
        updatedAt: now,
      })
      .where(guard),
  );

  const results = (await db.batch(
    statements as unknown as DbBatchArg,
  )) as unknown as Array<{ meta?: { changes?: number } }>;
  if ((results[results.length - 1]?.meta?.changes ?? 0) === 0) {
    throw new ValidationError(
      "Stock record was changed concurrently. Reload the item and try again.",
    );
  }
  const actualBefore = inv.quantityOnHand;
  const actualOnHand = newOnHand;

  await recordActivityLog({
    actorUserId: actorId,
    actorEmail: params.actorEmail ?? null,
    action: "inventory.adjust",
    resourceType: "inventory",
    resourceId: inv.id,
    summary:
      delta !== 0
        ? `Adjusted SKU ${inv.sku} by ${delta > 0 ? `+${delta}` : delta} (${actualBefore} → ${actualOnHand})`
        : `Updated stock settings for SKU ${inv.sku}`,
    after: {
      sku: inv.sku,
      quantityOnHand: actualOnHand,
      lowStockThreshold: nextThreshold,
      allowBackorder: nextAllowBackorder,
      adjustmentReference,
    },
  });

  return {
    id: inv.id,
    sku: inv.sku,
    previousOnHand: actualBefore,
    newOnHand: actualOnHand,
    quantityReserved: inv.quantityReserved,
    adjustmentReference,
  };
}

export async function upsertSupplier(params: {
  id?: string;
  name: string;
  code?: string;
  contactName?: string | null;
  email?: string | null;
  phone?: string | null;
  city?: string | null;
  country?: string;
  materialsSupplied?: string | null;
  notes?: string | null;
  isActive?: boolean;
}) {
  const db = await getDb();
  const name = sanitizeText(params.name);
  if (name.length < 2) {
    throw new ValidationError("Supplier name is required.");
  }
  const code = (
    params.code ? sanitizeText(params.code) : slugify(name)
  ).toUpperCase();
  const now = nowIso();

  if (params.id) {
    await db
      .update(suppliers)
      .set({
        name,
        code,
        contactName: params.contactName
          ? sanitizeText(params.contactName)
          : null,
        email: params.email ? sanitizeText(params.email) : null,
        phone: params.phone ? sanitizeText(params.phone) : null,
        city: params.city ? sanitizeText(params.city) : null,
        country: params.country
          ? sanitizeText(params.country)
          : "Rwanda",
        materialsSupplied: params.materialsSupplied
          ? sanitizeText(params.materialsSupplied)
          : null,
        notes: params.notes ? sanitizeMultilineText(params.notes) : null,
        isActive: params.isActive ?? true,
        updatedAt: now,
      })
      .where(eq(suppliers.id, params.id));
    return { id: params.id, code, name };
  }

  const id = generateId("sup");
  await db.insert(suppliers).values({
    id,
    name,
    code,
    contactName: params.contactName
      ? sanitizeText(params.contactName)
      : null,
    email: params.email ? sanitizeText(params.email) : null,
    phone: params.phone ? sanitizeText(params.phone) : null,
    city: params.city ? sanitizeText(params.city) : null,
    country: params.country ? sanitizeText(params.country) : "Rwanda",
    materialsSupplied: params.materialsSupplied
      ? sanitizeText(params.materialsSupplied)
      : null,
    notes: params.notes ? sanitizeMultilineText(params.notes) : null,
    isActive: params.isActive ?? true,
    createdAt: now,
    updatedAt: now,
  });

  return { id, code, name };
}

export async function createPurchaseOrder(params: {
  supplierId: string;
  expectedAt?: string | null;
  notes?: string | null;
  items: {
    inventoryId: string;
    quantity: number;
    unitCost: number;
  }[];
  actorUserId?: string | null;
}) {
  const db = await getDb();
  if (!params.items.length) {
    throw new ValidationError("Purchase order requires at least one SKU line.");
  }

  const supRows = await db
    .select()
    .from(suppliers)
    .where(eq(suppliers.id, params.supplierId))
    .limit(1);
  if (!supRows[0]) {
    throw new NotFoundError("Supplier not found.");
  }

  const resolvedLines: {
    inventoryId: string;
    sku: string;
    productName: string;
    quantity: number;
    unitCost: number;
  }[] = [];

  let totalAmount = 0;
  for (const line of params.items) {
    const qty = Math.max(1, Math.trunc(line.quantity));
    const cost = Math.max(0, Math.round(line.unitCost));
    const invRow = await db
      .select({
        id: inventory.id,
        sku: inventory.sku,
        productName: products.name,
      })
      .from(inventory)
      .innerJoin(products, eq(inventory.productId, products.id))
      .where(eq(inventory.id, line.inventoryId))
      .limit(1);
    if (!invRow[0]) {
      throw new ValidationError(`Unknown inventory item ${line.inventoryId}`);
    }
    resolvedLines.push({
      inventoryId: invRow[0].id,
      sku: invRow[0].sku,
      productName: invRow[0].productName,
      quantity: qty,
      unitCost: cost,
    });
    totalAmount += qty * cost;
  }

  const now = nowIso();
  const actorId = await resolveValidActorId(db, params.actorUserId);
  const poNumber = `PO-${now.slice(0, 4)}-${Math.floor(10000 + Math.random() * 90000)}`;
  const id = generateId("po");

  await db.insert(purchaseOrders).values({
    id,
    poNumber,
    supplierId: params.supplierId,
    status: "ordered",
    currency: "RWF",
    totalAmount,
    expectedAt: params.expectedAt || null,
    itemsJson: JSON.stringify(resolvedLines),
    notes: params.notes ? sanitizeMultilineText(params.notes) : null,
    createdByUserId: actorId,
    createdAt: now,
    updatedAt: now,
  });

  return { id, poNumber, totalAmount };
}

export async function receivePurchaseOrder(params: {
  purchaseOrderId: string;
  actorUserId?: string | null;
}) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(purchaseOrders)
    .where(eq(purchaseOrders.id, params.purchaseOrderId))
    .limit(1);
  const po = rows[0];
  if (!po) {
    throw new NotFoundError("Purchase order not found.");
  }
  if (po.status === "received") {
    throw new ValidationError("Purchase order has already been received into stock.");
  }

  let items: {
    inventoryId: string;
    sku: string;
    productName: string;
    quantity: number;
    unitCost: number;
  }[] = [];
  try {
    items = JSON.parse(po.itemsJson);
  } catch {
    items = [];
  }

  const now = nowIso();
  const actorId = await resolveValidActorId(db, params.actorUserId);

  // SINGLE TRANSACTION — stock increments, movement ledger rows and the
  // conditional PO status claim commit together in one db.batch(). Every
  // statement is guarded by the PO still being in its pre-receive status:
  // a concurrent or retried receive matches zero rows everywhere (the claim
  // runs last and is detected after commit), and a statement failure rolls
  // the entire transaction back — no intermediate durable state can exist.
  const stillOnPrevStatus = sql`EXISTS (SELECT 1 FROM purchase_orders WHERE id = ${po.id} AND status = ${po.status})`;

  const writes: DbBatchItem[] = [];
  for (const line of items) {
    const invRows = await db
      .select()
      .from(inventory)
      .where(eq(inventory.id, line.inventoryId))
      .limit(1);
    const inv = invRows[0];
    if (!inv) continue;

    writes.push(
      db
        .insert(inventoryMovements)
        .select(
          db
            .select({
      id: sql`${generateId("imov")}`.as("id"),
      inventoryId: sql`${inv.id}`.as("inventoryId"),
      productId: sql`${inv.productId}`.as("productId"),
      variantId: sql`${inv.variantId}`.as("variantId"),
      movementType: sql`${"purchase_order_received"}`.as("movementType"),
      quantityDelta: sql`${line.quantity}`.as("quantityDelta"),
      previousOnHand: sql`${inv.quantityOnHand}`.as("previousOnHand"),
      newOnHand: sql`${inv.quantityOnHand + line.quantity}`.as("newOnHand"),
      previousReserved: sql`${inv.quantityReserved}`.as("previousReserved"),
      newReserved: sql`${inv.quantityReserved}`.as("newReserved"),
      referenceType: sql`${"purchase_order"}`.as("referenceType"),
      referenceId: sql`${po.poNumber}`.as("referenceId"),
      reason: sql`${`Received ${po.poNumber}`}`.as("reason"),
      actorUserId: sql`${actorId}`.as("actorUserId"),
      createdAt: sql`${now}`.as("createdAt"),
            })
            .from(purchaseOrders)
            .where(
              and(
                eq(purchaseOrders.id, po.id),
                eq(purchaseOrders.status, po.status),
              ),
            )
            .limit(1),
        ),
    );
    writes.push(
      db
        .update(inventory)
        .set({
          quantityOnHand: sql`${inventory.quantityOnHand} + ${line.quantity}`,
          updatedAt: now,
        })
        .where(and(eq(inventory.id, inv.id), stillOnPrevStatus)),
    );
  }

  // The conditional status claim runs LAST; its change count decides success.
  writes.push(
    db
      .update(purchaseOrders)
      .set({
        status: "received",
        receivedAt: now,
        updatedAt: now,
      })
      .where(
        and(eq(purchaseOrders.id, po.id), eq(purchaseOrders.status, po.status)),
      ),
  );

  const results = (await db.batch(
    writes as unknown as DbBatchArg,
  )) as unknown as Array<{ meta?: { changes?: number } }>;
  if ((results[results.length - 1]?.meta?.changes ?? 0) === 0) {
    throw new ValidationError(
      "Purchase order has already been received into stock.",
    );
  }

  return { id: po.id, poNumber: po.poNumber, status: "received" };
}