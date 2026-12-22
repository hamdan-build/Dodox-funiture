/**
 * CANONICAL STOCK-HEALTH RULES — the single authoritative business-logic
 * implementation for inventory classification. Dashboard, Reports and the
 * Inventory module all classify through this module so the same underlying
 * record can never appear in contradictory states across pages.
 *
 * States:
 *  - `made_to_order` : product availability is "made-to-order"; normal zero
 *                      physical stock is NOT a stockout for these products.
 *  - `out_of_stock`  : availability explicitly "out-of-stock", or a tracked
 *                      in-stock product whose available quantity is 0.
 *  - `low_stock`     : available quantity is above 0 but at/below the
 *                      configured low-stock threshold.
 *  - `healthy`       : available quantity above the threshold.
 *  - `untracked`     : no inventory record (only produced by left joins).
 *
 * Quantities:
 *  - available = max(0, onHand − reserved); negative or invalid inputs are
 *    clamped so they can never fabricate a misleading state.
 */

export type StockHealth =
  | "healthy"
  | "low_stock"
  | "out_of_stock"
  | "made_to_order"
  | "untracked";

export interface StockHealthInput {
  /** products.availability: "in-stock" | "made-to-order" | "out-of-stock" */
  availability?: string | null;
  quantityOnHand?: number | null;
  quantityReserved?: number | null;
  lowStockThreshold?: number | null;
  /** false when the product has no inventory record (left join). */
  tracked?: boolean;
}

function safeInt(value: number | null | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.trunc(value);
}

/** Available = on-hand minus reservations, clamped to >= 0. */
export function availableQuantity(
  quantityOnHand: number | null | undefined,
  quantityReserved: number | null | undefined,
): number {
  const onHand = Math.max(0, safeInt(quantityOnHand));
  const reserved = Math.max(0, safeInt(quantityReserved));
  return Math.max(0, onHand - reserved);
}

/** Canonical low-stock threshold (never negative). */
export function normalizedThreshold(
  lowStockThreshold: number | null | undefined,
): number {
  return Math.max(0, safeInt(lowStockThreshold));
}

/** The single classification function used by every inventory-facing module. */
export function classifyStockHealth(input: StockHealthInput): StockHealth {
  if (input.tracked === false) {
    return "untracked";
  }
  const availability = input.availability ?? "in-stock";
  if (availability === "made-to-order") {
    return "made_to_order";
  }
  if (availability === "out-of-stock") {
    return "out_of_stock";
  }

  const available = availableQuantity(
    input.quantityOnHand,
    input.quantityReserved,
  );
  if (available === 0) {
    return "out_of_stock";
  }
  if (available <= normalizedThreshold(input.lowStockThreshold)) {
    return "low_stock";
  }
  return "healthy";
}

/** Convenience wrapper returning the numeric available quantity. */
export function stockHealthWithAvailable(input: StockHealthInput): {
  stockHealth: StockHealth;
  available: number;
} {
  return {
    stockHealth: classifyStockHealth(input),
    available: availableQuantity(input.quantityOnHand, input.quantityReserved),
  };
}
