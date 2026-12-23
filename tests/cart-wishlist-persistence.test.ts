import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it, vi } from "vitest";

/**
 * Regression coverage for the P0 hydration fix: the cart and wishlist stores
 * use `skipHydration: true`, so persisted data is only restored when
 * `StoreHydrator` (mounted in the root layout) calls `.persist.rehydrate()`.
 * These tests pin (a) the on-disk format stays compatible with stored
 * customer data, (b) rehydrate actually restores it, and (c) the hydrator
 * stays wired into the layout.
 */

const ROOT = path.resolve(__dirname, "..");

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(index: number) {
    return [...this.map.keys()][index] ?? null;
  }
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.map.set(key, String(value));
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  clear() {
    this.map.clear();
  }
}

vi.stubGlobal("localStorage", new MemoryStorage());

const { useCartStore } = await import("@/store/cart");
const { useWishlistStore } = await import("@/store/wishlist");

const persistedCartItem = {
  key: "prod-test|oak|natural",
  productId: "prod-test",
  slug: "test-piece",
  name: "Test Piece",
  category: "living-room" as const,
  image: "/images/products/test.jpg",
  basePrice: 100000,
  unitPrice: 100000,
  quantity: 2,
  selections: [],
  availability: "in-stock" as const,
  leadTime: "2-4 weeks",
};

const persistedWishlistItem = {
  productId: "prod-test",
  slug: "test-piece",
  name: "Test Piece",
  image: "/images/products/test.jpg",
  addedAt: 1700000000000,
};

function resetStores() {
  useCartStore.setState({
    items: [],
    promoCode: null,
    serverPromo: null,
    careProtection: false,
  });
  useWishlistStore.setState({ items: [] });
}

beforeAll(() => {
  resetStores();
});

describe("cart persistence (dodox.cart.v1)", () => {
  it("rehydrates an existing v1 payload exactly as stored", async () => {
    localStorage.clear();
    resetStores();
    // Shape written by zustand persist for this store (partialized keys only).
    localStorage.setItem(
      "dodox.cart.v1",
      JSON.stringify({
        state: {
          items: [persistedCartItem],
          promoCode: "WELCOME10",
          serverPromo: null,
          careProtection: true,
        },
        version: 0,
      }),
    );

    await useCartStore.persist.rehydrate();

    const state = useCartStore.getState();
    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toMatchObject({
      productId: "prod-test",
      quantity: 2,
      unitPrice: 100000,
    });
    expect(state.promoCode).toBe("WELCOME10");
    expect(state.careProtection).toBe(true);
  });

  it("round-trips addItem through localStorage and survives a reload", async () => {
    localStorage.clear();
    resetStores();

    useCartStore.getState().addItem({ ...persistedCartItem });

    const raw = localStorage.getItem("dodox.cart.v1");
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw as string);
    // Same top-level contract zustand persist has always written.
    expect(Object.keys(parsed).sort()).toEqual(["state", "version"]);
    expect(Object.keys(parsed.state).sort()).toEqual([
      "careProtection",
      "items",
      "promoCode",
      "serverPromo",
    ]);
    expect(parsed.state.items).toHaveLength(1);

    // Simulate a full page reload: a brand-new store module (fresh state)
    // hydrating from the same localStorage — exactly what StoreHydrator does
    // on mount. (Calling setState on the live store would make zustand
    // persist the empty state back, so a module reset is required here.)
    vi.resetModules();
    const freshCart = await import("@/store/cart");
    expect(freshCart.useCartStore.getState().items).toHaveLength(0);
    await freshCart.useCartStore.persist.rehydrate();
    expect(freshCart.useCartStore.getState().items).toHaveLength(1);
    expect(freshCart.useCartStore.getState().items[0].name).toBe("Test Piece");
  });

  it("keeps skipHydration so SSR markup stays mismatch-free", () => {
    // If someone removes skipHydration, SSR would render persisted contents
    // on the server and hydration would warn; if someone removes the
    // hydrator mount (layout test below), the cart would never restore.
    const source = fs.readFileSync(path.join(ROOT, "store/cart.ts"), "utf8");
    expect(source).toContain("skipHydration: true");
  });
});

describe("wishlist persistence (dodox.wishlist.v1)", () => {
  it("rehydrates an existing v1 payload exactly as stored", async () => {
    localStorage.clear();
    resetStores();
    localStorage.setItem(
      "dodox.wishlist.v1",
      JSON.stringify({ state: { items: [persistedWishlistItem] }, version: 0 }),
    );

    await useWishlistStore.persist.rehydrate();

    const items = useWishlistStore.getState().items;
    expect(items).toHaveLength(1);
    expect(items[0].productId).toBe("prod-test");
    expect(items[0].addedAt).toBe(1700000000000);
  });

  it("round-trips toggle() through localStorage and survives a reload", async () => {
    localStorage.clear();
    resetStores();

    const added = useWishlistStore.getState().toggle({
      productId: "prod-test",
      slug: "test-piece",
      name: "Test Piece",
      image: "/images/products/test.jpg",
    } as never);
    expect(added).toBe(true);

    const raw = localStorage.getItem("dodox.wishlist.v1");
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw as string);
    expect(Object.keys(parsed).sort()).toEqual(["state", "version"]);
    expect(Object.keys(parsed.state)).toEqual(["items"]);

    // Fresh module instance = full page reload, then hydrate like the
    // StoreHydrator does on mount.
    vi.resetModules();
    const freshWishlist = await import("@/store/wishlist");
    expect(freshWishlist.useWishlistStore.getState().items).toHaveLength(0);
    await freshWishlist.useWishlistStore.persist.rehydrate();
    expect(freshWishlist.useWishlistStore.getState().items).toHaveLength(1);
    expect(freshWishlist.useWishlistStore.getState().has("prod-test")).toBe(
      true,
    );
  });

  it("keeps skipHydration so SSR markup stays mismatch-free", () => {
    const source = fs.readFileSync(
      path.join(ROOT, "store/wishlist.ts"),
      "utf8",
    );
    expect(source).toContain("skipHydration: true");
  });
});

describe("StoreHydrator wiring", () => {
  const layout = fs.readFileSync(path.join(ROOT, "app/layout.tsx"), "utf8");
  const hydrator = fs.readFileSync(
    path.join(ROOT, "components/store-hydrator.tsx"),
    "utf8",
  );

  it("is mounted in the root layout", () => {
    expect(layout).toContain("<StoreHydrator />");
    expect(layout).toContain(
      'from "@/components/store-hydrator"',
    );
  });

  it("rehydrates both stores after mount", () => {
    expect(hydrator).toContain("useCartStore.persist.rehydrate()");
    expect(hydrator).toContain("useWishlistStore.persist.rehydrate()");
    expect(hydrator).toContain("useEffect");
  });
});
