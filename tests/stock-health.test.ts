import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { getDb } from "@/lib/server/db/client";
import { inventory, products } from "@/lib/server/db/schema";
import {
  availableQuantity,
  classifyStockHealth,
  normalizedThreshold,
} from "@/lib/server/services/stock-health";
import {
  getDashboardOverview,
} from "@/lib/server/services/dashboard.service";
import { getAdminAnalyticsReport } from "@/lib/server/services/reports.service";
import { listAdminInventory } from "@/lib/server/services/inventory.service";
import { installTestCloudflareEnv } from "./helpers/sqlite-d1";

describe("Phase 4 — Canonical Inventory Consistency & Reporting", () => {
  beforeEach(() => {
    installTestCloudflareEnv();
  });

  it("classifies every stock-health edge case canonically", () => {
    // Available quantity maths: clamps negatives, reservations and junk.
    expect(availableQuantity(10, 3)).toBe(7);
    expect(availableQuantity(10, 30)).toBe(0);
    expect(availableQuantity(-5, 0)).toBe(0);
    expect(availableQuantity(10, -2)).toBe(10);
    expect(availableQuantity(null, null)).toBe(0);
    expect(availableQuantity(Number.NaN, 2)).toBe(0);
    expect(normalizedThreshold(-4)).toBe(0);
    expect(normalizedThreshold(null)).toBe(0);

    // Above threshold → healthy
    expect(
      classifyStockHealth({
        availability: "in-stock",
        quantityOnHand: 10,
        quantityReserved: 0,
        lowStockThreshold: 2,
      }),
    ).toBe("healthy");

    // Exactly at threshold → low stock
    expect(
      classifyStockHealth({
        availability: "in-stock",
        quantityOnHand: 2,
        quantityReserved: 0,
        lowStockThreshold: 2,
      }),
    ).toBe("low_stock");

    // Below threshold → low stock
    expect(
      classifyStockHealth({
        availability: "in-stock",
        quantityOnHand: 1,
        quantityReserved: 0,
        lowStockThreshold: 2,
      }),
    ).toBe("low_stock");

    // Zero available → out of stock (tracked in-stock product)
    expect(
      classifyStockHealth({
        availability: "in-stock",
        quantityOnHand: 0,
        quantityReserved: 0,
        lowStockThreshold: 2,
      }),
    ).toBe("out_of_stock");

    // Reservations consume availability
    expect(
      classifyStockHealth({
        availability: "in-stock",
        quantityOnHand: 5,
        quantityReserved: 5,
        lowStockThreshold: 2,
      }),
    ).toBe("out_of_stock");

    // Negative / invalid quantities never fabricate a healthy state
    expect(
      classifyStockHealth({
        availability: "in-stock",
        quantityOnHand: -3,
        quantityReserved: 0,
        lowStockThreshold: 2,
      }),
    ).toBe("out_of_stock");
    expect(
      classifyStockHealth({
        availability: "in-stock",
        quantityOnHand: Number.NaN,
        quantityReserved: null,
        lowStockThreshold: 2,
      }),
    ).toBe("out_of_stock");

    // Made-to-order with normal zero physical stock is NOT a stockout.
    expect(
      classifyStockHealth({
        availability: "made-to-order",
        quantityOnHand: 0,
        quantityReserved: 0,
        lowStockThreshold: 0,
      }),
    ).toBe("made_to_order");

    // Explicit out-of-stock availability
    expect(
      classifyStockHealth({
        availability: "out-of-stock",
        quantityOnHand: 4,
        quantityReserved: 0,
        lowStockThreshold: 2,
      }),
    ).toBe("out_of_stock");

    // Untracked (no inventory record)
    expect(classifyStockHealth({ tracked: false })).toBe("untracked");
  });

  it("keeps dashboard, reports and inventory in agreement for the same records", async () => {
    const { ensureSeeded } = await import("@/lib/server/db/seed");
    const db = await getDb();
    await ensureSeeded(db);

    // Construct five deterministic product states.
    const scenarios: {
      slug: string;
      availability: string;
      onHand: number;
      reserved: number;
      threshold: number;
      expected: ReturnType<typeof classifyStockHealth>;
    }[] = [
      {
        slug: "imanzi-sculptural-boucle-sofa",
        availability: "in-stock",
        onHand: 10,
        reserved: 0,
        threshold: 2,
        expected: "healthy",
      },
      {
        slug: "kigali-oak-coffee-table",
        availability: "in-stock",
        onHand: 2,
        reserved: 0,
        threshold: 2,
        expected: "low_stock",
      },
      {
        slug: "virunga-king-platform-bed",
        availability: "in-stock",
        onHand: 0,
        reserved: 0,
        threshold: 2,
        expected: "out_of_stock",
      },
      {
        slug: "akagera-six-seater-dining-suite",
        availability: "made-to-order",
        onHand: 0,
        reserved: 0,
        threshold: 0,
        expected: "made_to_order",
      },
      {
        slug: "gishwati-rattan-lounge-chair",
        availability: "in-stock",
        onHand: 5,
        reserved: 5,
        threshold: 2,
        expected: "out_of_stock",
      },
    ];

    for (const s of scenarios) {
      const rows = await db
        .select({ id: products.id })
        .from(products)
        .where(eq(products.slug, s.slug))
        .limit(1);
      expect(rows[0], `missing product ${s.slug}`).toBeDefined();
      await db
        .update(products)
        .set({ availability: s.availability })
        .where(eq(products.id, rows[0]!.id));
      await db
        .update(inventory)
        .set({
          quantityOnHand: s.onHand,
          quantityReserved: s.reserved,
          lowStockThreshold: s.threshold,
        })
        .where(eq(inventory.productId, rows[0]!.id));
    }

    // --- Inventory module ---
    const inv = await listAdminInventory({});
    const bySlug = new Map(inv.items.map((i) => [i.productSlug, i]));
    for (const s of scenarios) {
      const item = bySlug.get(s.slug);
      expect(item, `inventory missing ${s.slug}`).toBeDefined();
      expect(item!.stockHealth).toBe(s.expected);
      expect(item!.available).toBe(
        availableQuantity(s.onHand, s.reserved),
      );
    }

    // --- Dashboard ---
    const dashboard = await getDashboardOverview({
      roles: ["super_admin"],
      permissions: [],
    });
    expect(dashboard.visibility.inventory).toBe(true);

    // --- Reports ---
    const report = await getAdminAnalyticsReport({ days: 30 });

    // Cross-module agreement on stock-health counts (no archived products
    // exist in the seeded catalogue, so all three cover the same records).
    expect(dashboard.metrics.lowStockCount).toBe(inv.summary.lowStockCount);
    expect(dashboard.metrics.outOfStockCount).toBe(inv.summary.outOfStockCount);
    expect(dashboard.metrics.madeToOrderCount).toBe(inv.summary.madeToOrderCount);
    expect(report.inventoryValuation.lowStockCount).toBe(
      inv.summary.lowStockCount,
    );
    expect(report.inventoryValuation.outOfStockCount).toBe(
      inv.summary.outOfStockCount,
    );
    expect(report.inventoryValuation.madeToOrderCount).toBe(
      inv.summary.madeToOrderCount,
    );

    // Dashboard alerts cover low + out, but never made-to-order rows.
    const alertSlugs = new Set(
      dashboard.lowStockProducts.map((p) => p.productSlug),
    );
    expect(alertSlugs.has("kigali-oak-coffee-table")).toBe(true); // low
    expect(alertSlugs.has("virunga-king-platform-bed")).toBe(true); // out
    expect(alertSlugs.has("gishwati-rattan-lounge-chair")).toBe(true); // out (reserved)
    expect(alertSlugs.has("akagera-six-seater-dining-suite")).toBe(false); // MTO
    expect(alertSlugs.has("imanzi-sculptural-boucle-sofa")).toBe(false); // healthy

    // Reports low list contains only low rows; out list only out rows.
    expect(
      report.inventoryValuation.lowStockItems.some(
        (i) => i.sku === bySlug.get("kigali-oak-coffee-table")!.sku,
      ),
    ).toBe(true);
    expect(
      report.inventoryValuation.lowStockItems.some(
        (i) => i.sku === bySlug.get("virunga-king-platform-bed")!.sku,
      ),
    ).toBe(false);
    expect(
      report.inventoryValuation.outOfStockItems.some(
        (i) => i.sku === bySlug.get("virunga-king-platform-bed")!.sku,
      ),
    ).toBe(true);
    expect(
      report.inventoryValuation.outOfStockItems.some(
        (i) => i.sku === bySlug.get("akagera-six-seater-dining-suite")!.sku,
      ),
    ).toBe(false);
  });
});
