import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getD1Binding, getDb } from "@/lib/server/db/client";
import {
  customers,
  inventory,
  inventoryMovements,
  notifications,
  orders,
  orderItems,
  orderStatusHistory,
  purchaseOrders,
  stockAdjustments,
} from "@/lib/server/db/schema";
import { ensureSeeded } from "@/lib/server/db/seed";
import { ValidationError } from "@/lib/server/errors";
import { getPublishedProductsFromDb } from "@/lib/server/services/catalogue.service";
import {
  adjustInventoryStock,
  createPurchaseOrder,
  receivePurchaseOrder,
  upsertSupplier,
} from "@/lib/server/services/inventory.service";
import {
  createOrderRequest,
  getAdminOrderDetail,
  recordAdminOrderPayment,
  updateAdminOrderStatus,
} from "@/lib/server/services/order.service";
import {
  canTransitionOrderStatus,
  fingerprintCheckoutPayload,
  ORDER_STATUS_TRANSITIONS,
} from "@/lib/orders";
import { installTestCloudflareEnv } from "@/tests/helpers/sqlite-d1";

const actor = {
  id: "usr_admin",
  name: "Studio Admin",
  email: "admin@dodox.rw",
};

function inputFor(
  pieceSlug: string,
  overrides: { email?: string; idempotencyKey?: string | null } = {},
) {
  return {
    customer: {
      firstName: "Integrity",
      lastName: "Tester",
      email: overrides.email ?? "integrity@example.rw",
      phone: "+250 788 111 222",
      city: "Kigali",
      district: "Gasabo · Nyarutarama",
      address: "KG 7 Ave, House 2",
      deliveryMethod: "kigali-white-glove" as const,
    },
    lines: [{ slug: pieceSlug, quantity: 1, selections: [] }],
    careProtection: false,
    idempotencyKey: overrides.idempotencyKey ?? null,
  };
}

describe("Phase 5 — Order integrity: idempotency, atomicity, transitions, payment", () => {
  beforeEach(async () => {
    installTestCloudflareEnv();
    const db = await getDb();
    await ensureSeeded(db);
  });

  it("returns the original order for a replayed idempotency key without double writes", async () => {
    const db = await getDb();
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];
    const key = "idem-key-test-0001";

    const first = await createOrderRequest(
      inputFor(piece.slug, { idempotencyKey: key }),
    );
    const replay = await createOrderRequest(
      inputFor(piece.slug, { idempotencyKey: key }),
    );

    // Same order back — no second creation, no second tracking token.
    expect(replay.id).toBe(first.id);
    expect(replay.reference).toBe(first.reference);
    expect(replay.trackingToken).toBeNull();

    const orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.customerEmail, "integrity@example.rw"));
    expect(orderRows.length).toBe(1);
    expect(orderRows[0].idempotencyKey).toBe(key);

    // Customer counters and side tables were written exactly once.
    const cust = (
      await db
        .select()
        .from(customers)
        .where(eq(customers.email, "integrity@example.rw"))
    )[0];
    expect(cust.orderCount).toBe(1);

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, first.id));
    expect(items.length).toBe(1);

    const notifs = await db
      .select()
      .from(notifications)
      .where(eq(notifications.href, `/admin/orders/${first.id}`));
    expect(notifs.length).toBe(1);

    // A different key creates a genuinely new order for the same customer.
    const second = await createOrderRequest(
      inputFor(piece.slug, { idempotencyKey: "idem-key-test-0002" }),
    );
    expect(second.reference).not.toBe(first.reference);
    const custAfter = (
      await db
        .select()
        .from(customers)
        .where(eq(customers.email, "integrity@example.rw"))
    )[0];
    expect(custAfter.orderCount).toBe(2);
  });

  it("rolls back every write when a mid-batch statement fails (no partial orders)", async () => {
    const db = await getDb();
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];

    const seed = await createOrderRequest(
      inputFor(piece.slug, { email: "rollback-seed@example.rw" }),
    );
    const ordersBefore = (await db.select().from(orders)).length;

    // Poison the next reference so the orders INSERT inside the batch fails
    // with UNIQUE constraint (the batch must then roll back the customer
    // INSERT that precedes it).
    const prefix = seed.reference.slice(0, -6); // "XIREL-2026-"
    const poisoned = `${prefix}${String(
      Number(seed.reference.slice(-6)) + 1,
    ).padStart(6, "0")}`;
    await db
      .update(orders)
      .set({ reference: poisoned })
      .where(eq(orders.id, seed.id));

    await expect(
      createOrderRequest(
        inputFor(piece.slug, { email: "rollback-target@example.rw" }),
      ),
    ).rejects.toThrow();

    const rolledBackCustomer = await db
      .select()
      .from(customers)
      .where(eq(customers.email, "rollback-target@example.rw"));
    expect(rolledBackCustomer.length).toBe(0);
    expect((await db.select().from(orders)).length).toBe(ordersBefore);
  });

  it("allocates distinct order references under concurrent submissions", async () => {
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];

    const results = await Promise.all(
      [1, 2, 3, 4].map((i) =>
        createOrderRequest(
          inputFor(piece.slug, {
            email: `concurrent${i}@example.rw`,
            idempotencyKey: `concurrent-key-${i}`,
          }),
        ),
      ),
    );

    const refs = results.map((r) => r.reference);
    expect(new Set(refs).size).toBe(4);
    for (const ref of refs) {
      expect(ref).toMatch(/^XIREL-\d{4}-\d{6}$/);
    }
  });

  it("enforces the server-side status transition graph", async () => {
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];

    // Graph unit facts: terminal states and skipped steps are rejected.
    expect(canTransitionOrderStatus("received", "delivered")).toBe(false);
    expect(canTransitionOrderStatus("delivered", "cancelled")).toBe(false);
    expect(canTransitionOrderStatus("cancelled", "confirmed")).toBe(false);
    expect(canTransitionOrderStatus("received", "under_review")).toBe(true);
    expect(ORDER_STATUS_TRANSITIONS.delivered).toEqual([]);

    const order = await createOrderRequest(
      inputFor(piece.slug, { email: "transitions@example.rw" }),
    );

    await expect(
      updateAdminOrderStatus({
        orderId: order.id,
        nextStatus: "delivered",
        actor,
      }),
    ).rejects.toThrow(ValidationError);

    let detail = await getAdminOrderDetail(order.id);
    expect(detail.order.status).toBe("received");

    await updateAdminOrderStatus({
      orderId: order.id,
      nextStatus: "cancelled",
      actor,
    });
    await expect(
      updateAdminOrderStatus({
        orderId: order.id,
        nextStatus: "confirmed",
        actor,
      }),
    ).rejects.toThrow(ValidationError);

    detail = await getAdminOrderDetail(order.id);
    expect(detail.order.status).toBe("cancelled");
  });

  it("reserves on confirm, releases on cancel, and never implies payment", async () => {
    const db = await getDb();
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];
    const invBefore = (
      await db
        .select()
        .from(inventory)
        .where(eq(inventory.productId, piece.id))
        .limit(1)
    )[0];

    const order = await createOrderRequest(
      inputFor(piece.slug, { email: "reserve-release@example.rw" }),
    );

    await updateAdminOrderStatus({
      orderId: order.id,
      nextStatus: "confirmed",
      actor,
    });

    let inv = (
      await db
        .select()
        .from(inventory)
        .where(eq(inventory.id, invBefore.id))
    )[0];
    expect(inv.quantityReserved).toBe(invBefore.quantityReserved + 1);
    expect(inv.quantityOnHand).toBe(invBefore.quantityOnHand);

    // CONFIRMED ≠ PAID: confirmation must not change payment status.
    let detail = await getAdminOrderDetail(order.id);
    expect(detail.order.paymentStatus).toBe("unpaid_request");
    expect(detail.order.confirmedAt).not.toBeNull();

    await updateAdminOrderStatus({
      orderId: order.id,
      nextStatus: "cancelled",
      actor,
    });

    inv = (
      await db.select().from(inventory).where(eq(inventory.id, invBefore.id))
    )[0];
    expect(inv.quantityReserved).toBe(invBefore.quantityReserved);

    const movements = await db
      .select()
      .from(inventoryMovements)
      .where(eq(inventoryMovements.referenceId, order.id));
    const types = movements.map((m) => m.movementType);
    expect(types).toContain("reserve");
    expect(types).toContain("release");

    detail = await getAdminOrderDetail(order.id);
    expect(detail.order.status).toBe("cancelled");
    expect(detail.order.paymentStatus).toBe("unpaid_request");
  });

  it("records offline payments explicitly and rejects invalid payment transitions", async () => {
    const db = await getDb();
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];

    const order = await createOrderRequest(
      inputFor(piece.slug, { email: "payment@example.rw" }),
    );

    const paid = await recordAdminOrderPayment({
      orderId: order.id,
      paymentStatus: "paid",
      note: "Bank transfer confirmed by concierge.",
      actor,
    });
    expect(paid.order.paymentStatus).toBe("paid");

    // Audit history entry exists and is internal-only.
    const history = await db
      .select()
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, order.id));
    const paymentEntries = history.filter((h) =>
      (h.note ?? "").startsWith("Payment updated"),
    );
    expect(paymentEntries.length).toBe(1);
    expect(paymentEntries[0].isCustomerVisible).toBe(false);

    // paid -> partially_paid is not a valid payment transition.
    await expect(
      recordAdminOrderPayment({
        orderId: order.id,
        paymentStatus: "partially_paid",
        actor,
      }),
    ).rejects.toThrow(ValidationError);

    // paid -> refunded IS valid (offline refund workflow).
    const refunded = await recordAdminOrderPayment({
      orderId: order.id,
      paymentStatus: "refunded",
      actor,
    });
    expect(refunded.order.paymentStatus).toBe("refunded");
  });

  it("receives a purchase order idempotently with atomic stock and ledger writes", async () => {
    const db = await getDb();
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];
    const inv = (
      await db
        .select()
        .from(inventory)
        .where(eq(inventory.productId, piece.id))
        .limit(1)
    )[0];
    const onHandBefore = inv.quantityOnHand;
    const movementCountBefore = (
      await db.select().from(inventoryMovements)
    ).length;

    const supplier = await upsertSupplier({
      name: "Integrity Timber Co",
      code: "INT-TIM",
      country: "Rwanda",
    });
    const po = await createPurchaseOrder({
      supplierId: supplier.id,
      items: [{ inventoryId: inv.id, quantity: 7, unitCost: 40000 }],
      actorUserId: actor.id,
    });

    await receivePurchaseOrder({
      purchaseOrderId: po.id,
      actorUserId: actor.id,
    });

    const afterReceive = (
      await db.select().from(inventory).where(eq(inventory.id, inv.id))
    )[0];
    expect(afterReceive.quantityOnHand).toBe(onHandBefore + 7);

    const poMovements = await db
      .select()
      .from(inventoryMovements)
      .where(eq(inventoryMovements.referenceId, po.poNumber));
    expect(poMovements.length).toBe(1);

    // Retried receive is rejected and stock is NOT double-counted.
    await expect(
      receivePurchaseOrder({ purchaseOrderId: po.id, actorUserId: actor.id }),
    ).rejects.toThrow(ValidationError);

    const afterRetry = (
      await db.select().from(inventory).where(eq(inventory.id, inv.id))
    )[0];
    expect(afterRetry.quantityOnHand).toBe(onHandBefore + 7);
    expect((await db.select().from(inventoryMovements)).length).toBe(
      movementCountBefore + 1,
    );

    const poRow = (
      await db.select().from(purchaseOrders).where(eq(purchaseOrders.id, po.id))
    )[0];
    expect(poRow.status).toBe("received");
  });

  it("keeps manual stock adjustments atomic and never below zero", async () => {
    const db = await getDb();
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];
    const inv = (
      await db
        .select()
        .from(inventory)
        .where(eq(inventory.productId, piece.id))
        .limit(1)
    )[0];

    const restock = await adjustInventoryStock({
      inventoryId: inv.id,
      quantityChange: 5,
      adjustmentType: "restock",
      reason: "Weekly atelier intake",
      actorUserId: actor.id,
    });
    expect(restock.newOnHand).toBe(inv.quantityOnHand + 5);
    expect(restock.adjustmentReference).toMatch(/^ADJ-\d{8}-\d{4}$/);

    const afterRestock = (
      await db.select().from(inventory).where(eq(inventory.id, inv.id))
    )[0];
    expect(afterRestock.quantityOnHand).toBe(inv.quantityOnHand + 5);

    const adjustments = await db
      .select()
      .from(stockAdjustments)
      .where(eq(stockAdjustments.inventoryId, inv.id));
    expect(adjustments.length).toBe(1);
    expect(adjustments[0].quantityBefore).toBe(inv.quantityOnHand);
    expect(adjustments[0].quantityAfter).toBe(inv.quantityOnHand + 5);

    // Oversized write-off is rejected and writes nothing.
    const movementCount = (await db.select().from(inventoryMovements)).length;
    await expect(
      adjustInventoryStock({
        inventoryId: inv.id,
        quantityChange: -9999,
        adjustmentType: "damage_writeoff",
        reason: "Attempting to corrupt stock below zero",
        actorUserId: actor.id,
      }),
    ).rejects.toThrow(ValidationError);

    const unchanged = (
      await db.select().from(inventory).where(eq(inventory.id, inv.id))
    )[0];
    expect(unchanged.quantityOnHand).toBe(inv.quantityOnHand + 5);
    expect((await db.select().from(stockAdjustments)).length).toBe(1);
    expect((await db.select().from(inventoryMovements)).length).toBe(
      movementCount,
    );
  });

  it("rolls back the whole status transaction when a later statement fails (no partial transition)", async () => {
    const db = await getDb();
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];
    const invBefore = (
      await db
        .select()
        .from(inventory)
        .where(eq(inventory.productId, piece.id))
        .limit(1)
    )[0];

    const order = await createOrderRequest(
      inputFor(piece.slug, { email: "midtx-failure@example.rw" }),
    );
    const historyBefore = (
      await db
        .select()
        .from(orderStatusHistory)
        .where(eq(orderStatusHistory.orderId, order.id))
    ).length;

    // Fault injection: append a statement that violates a primary key so the
    // batch fails AFTER the status claim and side effects have executed
    // inside the transaction. The whole transaction must roll back.
    await db
      .insert(orderStatusHistory)
      .values({
        id: "poison-history-id",
        orderId: order.id,
        toStatus: "received",
        createdAt: new Date().toISOString(),
      });

    const d1 = await getD1Binding();
    const realBatch = d1.batch.bind(d1);
    const poison = db
      .insert(orderStatusHistory)
      .values({
        id: "poison-history-id", // duplicate primary key -> statement fails
        orderId: order.id,
        toStatus: "confirmed",
        createdAt: new Date().toISOString(),
      })
      .toSQL();
    const spy = vi
      .spyOn(d1, "batch")
      .mockImplementation(((statements: unknown[]) =>
        realBatch([
          ...(statements as never[]),
          poison as never,
        ] as never[])) as never);

    await expect(
      updateAdminOrderStatus({
        orderId: order.id,
        nextStatus: "confirmed",
        actor,
      }),
    ).rejects.toThrow();
    spy.mockRestore();

    // The claim, the audit row, the reservation and the customer counter
    // were ALL rolled back — no partial transition is observable.
    const detail = await getAdminOrderDetail(order.id);
    expect(detail.order.status).toBe("received");
    expect(detail.order.confirmedAt).toBeNull();

    const invAfter = (
      await db
        .select()
        .from(inventory)
        .where(eq(inventory.id, invBefore.id))
    )[0];
    expect(invAfter.quantityReserved).toBe(invBefore.quantityReserved);

    const historyAfter = await db
      .select()
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, order.id));
    // Only the pre-inserted poison row exists; the in-transaction audit row
    // was rolled back with everything else.
    expect(historyAfter.length).toBe(historyBefore + 1);

    const movements = await db
      .select()
      .from(inventoryMovements)
      .where(eq(inventoryMovements.referenceId, order.id));
    expect(movements.length).toBe(0);
  });

  it("lets exactly one of two conflicting concurrent transitions win without double side effects", async () => {
    const db = await getDb();
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];
    const invBefore = (
      await db
        .select()
        .from(inventory)
        .where(eq(inventory.productId, piece.id))
        .limit(1)
    )[0];

    const order = await createOrderRequest(
      inputFor(piece.slug, { email: "conflict@example.rw" }),
    );

    const results = await Promise.allSettled([
      updateAdminOrderStatus({
        orderId: order.id,
        nextStatus: "confirmed",
        actor,
      }),
      updateAdminOrderStatus({
        orderId: order.id,
        nextStatus: "cancelled",
        actor,
      }),
    ]);

    const rejected = results.filter((r) => r.status === "rejected");
    for (const r of rejected) {
      expect((r as PromiseRejectedResult).reason).toBeInstanceOf(
        ValidationError,
      );
    }

    const detail = await getAdminOrderDetail(order.id);
    expect(["confirmed", "cancelled"]).toContain(detail.order.status);

    // Exactly one transition ever left "received" — the loser wrote nothing.
    const fromReceived = await db
      .select()
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, order.id));
    expect(
      fromReceived.filter((h) => h.fromStatus === "received").length,
    ).toBe(1);

    // Inventory matches the winning status exactly once.
    const invAfter = (
      await db
        .select()
        .from(inventory)
        .where(eq(inventory.id, invBefore.id))
    )[0];
    if (detail.order.status === "confirmed") {
      expect(invAfter.quantityReserved).toBe(invBefore.quantityReserved + 1);
    } else {
      expect(invAfter.quantityReserved).toBe(invBefore.quantityReserved);
    }
    // Reserve/release movements never duplicate: at most one of each.
    const movements = await db
      .select()
      .from(inventoryMovements)
      .where(eq(inventoryMovements.referenceId, order.id));
    expect(
      movements.filter((m) => m.movementType === "reserve").length,
    ).toBeLessThanOrEqual(1);
    expect(
      movements.filter((m) => m.movementType === "release").length,
    ).toBeLessThanOrEqual(1);
  });

  it("makes repeated cancellation and release attempts side-effect free", async () => {
    const db = await getDb();
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];
    const invBefore = (
      await db
        .select()
        .from(inventory)
        .where(eq(inventory.productId, piece.id))
        .limit(1)
    )[0];

    const order = await createOrderRequest(
      inputFor(piece.slug, { email: "repeat-cancel@example.rw" }),
    );
    await updateAdminOrderStatus({
      orderId: order.id,
      nextStatus: "confirmed",
      actor,
    });
    await updateAdminOrderStatus({
      orderId: order.id,
      nextStatus: "cancelled",
      actor,
    });

    const historyCount = (
      await db
        .select()
        .from(orderStatusHistory)
        .where(eq(orderStatusHistory.orderId, order.id))
    ).length;
    const releaseCount = (
      await db
        .select()
        .from(inventoryMovements)
        .where(eq(inventoryMovements.referenceId, order.id))
    ).filter((m) => m.movementType === "release").length;
    expect(releaseCount).toBe(1);

    // Scenario 5: repeated cancellation (no note) is an early no-op.
    await updateAdminOrderStatus({
      orderId: order.id,
      nextStatus: "cancelled",
      actor,
    });
    // Scenario 5b: cancellation with a note is note-only (audit row, no
    // inventory side effects).
    await updateAdminOrderStatus({
      orderId: order.id,
      nextStatus: "cancelled",
      note: "Customer called to confirm cancellation.",
      actor,
    });
    // Scenario 6: any further attempt that could release again is rejected
    // by the transition graph (cancelled is terminal).
    await expect(
      updateAdminOrderStatus({
        orderId: order.id,
        nextStatus: "rejected",
        actor,
      }),
    ).rejects.toThrow(ValidationError);
    await expect(
      updateAdminOrderStatus({
        orderId: order.id,
        nextStatus: "confirmed",
        actor,
      }),
    ).rejects.toThrow(ValidationError);

    // Exactly one release movement ever, reservation stays restored.
    const invAfter = (
      await db
        .select()
        .from(inventory)
        .where(eq(inventory.id, invBefore.id))
    )[0];
    expect(invAfter.quantityReserved).toBe(invBefore.quantityReserved);
    const movements = await db
      .select()
      .from(inventoryMovements)
      .where(eq(inventoryMovements.referenceId, order.id));
    expect(
      movements.filter((m) => m.movementType === "release").length,
    ).toBe(1);
    expect(
      movements.filter((m) => m.movementType === "reserve").length,
    ).toBe(1);

    // Audit history: transition rows are exact — one received->confirmed,
    // one confirmed->cancelled, plus the one note-only row.
    const history = await db
      .select()
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, order.id));
    expect(
      history.filter(
        (h) => h.fromStatus === "received" && h.toStatus === "confirmed",
      ).length,
    ).toBe(1);
    expect(
      history.filter(
        (h) => h.fromStatus === "confirmed" && h.toStatus === "cancelled",
      ).length,
    ).toBe(1);
    expect(history.length).toBe(historyCount + 1); // only the note-only row
  });

  it("does not burn an idempotency key when the submission fails", async () => {
    const db = await getDb();
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];
    const key = "idem-key-retry-0001";

    const seed = await createOrderRequest(
      inputFor(piece.slug, { email: "retry-seed@example.rw" }),
    );
    const originalRef = seed.reference;
    // Poison the next reference so the first attempt fails inside the batch.
    const poisoned = `${originalRef.slice(0, -6)}${String(
      Number(originalRef.slice(-6)) + 1,
    ).padStart(6, "0")}`;
    await db
      .update(orders)
      .set({ reference: poisoned })
      .where(eq(orders.id, seed.id));

    await expect(
      createOrderRequest(
        inputFor(piece.slug, { email: "retry-target@example.rw", idempotencyKey: key }),
      ),
    ).rejects.toThrow();

    // The failed attempt persisted nothing — including the key.
    const burnedKey = await db
      .select()
      .from(orders)
      .where(eq(orders.idempotencyKey, key));
    expect(burnedKey.length).toBe(0);

    // Restore the reference and replay the SAME payload + key: it succeeds.
    await db
      .update(orders)
      .set({ reference: originalRef })
      .where(eq(orders.id, seed.id));
    const retry = await createOrderRequest(
      inputFor(piece.slug, { email: "retry-target@example.rw", idempotencyKey: key }),
    );
    expect(retry.reference).toMatch(/^XIREL-\d{4}-\d{6}$/);
    const stored = await db
      .select()
      .from(orders)
      .where(eq(orders.idempotencyKey, key));
    expect(stored.length).toBe(1);
    expect(stored[0].id).toBe(retry.id);
  });

  it("fingerprints checkout payloads so retries reuse a key and edits get a fresh one", () => {
    const base = JSON.stringify({
      values: { email: "a@b.rw", city: "Kigali" },
      lines: [{ slug: "imanzi-lounge", quantity: 1 }],
      care: false,
      promoCode: null,
    });
    // Identical payload -> identical fingerprint (same idempotency key).
    expect(fingerprintCheckoutPayload(base)).toBe(
      fingerprintCheckoutPayload(base),
    );
    // Changed customer details -> different fingerprint.
    expect(fingerprintCheckoutPayload(base)).not.toBe(
      fingerprintCheckoutPayload(
        JSON.stringify({
          values: { email: "changed@b.rw", city: "Kigali" },
          lines: [{ slug: "imanzi-lounge", quantity: 1 }],
          care: false,
          promoCode: null,
        }),
      ),
    );
    // Changed cart contents -> different fingerprint.
    expect(fingerprintCheckoutPayload(base)).not.toBe(
      fingerprintCheckoutPayload(
        JSON.stringify({
          values: { email: "a@b.rw", city: "Kigali" },
          lines: [{ slug: "imanzi-lounge", quantity: 2 }],
          care: false,
          promoCode: null,
        }),
      ),
    );
  });

  it("allows only one of two concurrent purchase-order receives", async () => {
    const db = await getDb();
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];
    const inv = (
      await db
        .select()
        .from(inventory)
        .where(eq(inventory.productId, piece.id))
        .limit(1)
    )[0];
    const onHandBefore = inv.quantityOnHand;

    const supplier = await upsertSupplier({
      name: "Concurrent Receive Co",
      code: "CON-RCV",
      country: "Rwanda",
    });
    const po = await createPurchaseOrder({
      supplierId: supplier.id,
      items: [{ inventoryId: inv.id, quantity: 4, unitCost: 30000 }],
      actorUserId: actor.id,
    });

    const results = await Promise.allSettled([
      receivePurchaseOrder({ purchaseOrderId: po.id, actorUserId: actor.id }),
      receivePurchaseOrder({ purchaseOrderId: po.id, actorUserId: actor.id }),
    ]);
    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");
    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);
    expect((rejected[0] as PromiseRejectedResult).reason).toBeInstanceOf(
      ValidationError,
    );

    const after = (
      await db.select().from(inventory).where(eq(inventory.id, inv.id))
    )[0];
    expect(after.quantityOnHand).toBe(onHandBefore + 4);
    const poMovements = await db
      .select()
      .from(inventoryMovements)
      .where(eq(inventoryMovements.referenceId, po.poNumber));
    expect(poMovements.length).toBe(1);
  });

  it("allows only one of two concurrent payment recordings (claim-last guard)", async () => {
    const products = await getPublishedProductsFromDb();
    const piece =
      products.find((p) => p.availability === "in-stock") ?? products[0];
    const order = await createOrderRequest(inputFor(piece.slug));

    // Both callers read paymentStatus=pending, then race the single-batch
    // claim: the first commit wins, the second sees 0 changed rows and must
    // fail with a concurrent-modification error instead of writing a
    // duplicate payment history entry.
    const results = await Promise.allSettled([
      recordAdminOrderPayment({
        orderId: order.id,
        paymentStatus: "paid",
        note: "Offline transfer received.",
        actor,
      }),
      recordAdminOrderPayment({
        orderId: order.id,
        paymentStatus: "paid",
        note: "Offline transfer received.",
        actor,
      }),
    ]);
    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");
    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);
    expect((rejected[0] as PromiseRejectedResult).reason).toBeInstanceOf(
      ValidationError,
    );
    expect(
      String((rejected[0] as PromiseRejectedResult).reason),
    ).toMatch(/concurrently|someone else/i);

    // Exactly ONE payment history entry exists after the race.
    const detail = await getAdminOrderDetail(order.id);
    expect(detail.order.paymentStatus).toBe("paid");
    const db = await getDb();
    const history = await db
      .select()
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, order.id));
    const paymentEntries = history.filter((h) =>
      (h.note ?? "").startsWith("Payment updated"),
    );
    expect(paymentEntries.length).toBe(1);
  });
});
