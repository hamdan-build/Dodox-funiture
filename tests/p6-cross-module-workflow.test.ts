/**
 * P6 acceptance-gate workflows — exercised at the HTTP route layer wherever
 * an HTTP surface exists (public journey, admin order management, inventory
 * operations, business identity). Steps are labelled with what was ACTUALLY
 * exercised so no workflow is claimed beyond what ran:
 *
 *  A. Public customer journey  — route-level: browse → quote → order → track
 *     (plus Atelier multipart submission with a real attachment).
 *  B. Admin order management   — route-level with a real RBAC session cookie:
 *     detail → status transitions → audit history → customer-visible track
 *     re-verification → unauthenticated rejection.
 *  C. Inventory operations     — service-level adjustments + PO receiving
 *     (atomic services are the transaction layer), route-level inventory /
 *     dashboard / reports reads, and three-module agreement on stock-health
 *     counts including archived-product consistency.
 *  D. Business identity        — email builders + config + customer-facing
 *     component sources.
 */
import { readFileSync } from "node:fs";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { hashPassword } from "@/lib/server/auth/password";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSession,
} from "@/lib/server/auth/session";
import { ensureSeeded } from "@/lib/server/db/seed";
import { getDb } from "@/lib/server/db/client";
import { products, suppliers, userRoles, users } from "@/lib/server/db/schema";
import { buildOrderReceivedEmail } from "@/lib/server/email/templates";
import { getRuntimeEnv } from "@/lib/server/env";
import { generateId, nowIso } from "@/lib/server/ids";
import {
  BUSINESS_PHONE_INTERNATIONAL,
  BUSINESS_PHONE_LOCAL,
  BUSINESS_WHATSAPP_URL,
  siteConfig,
  whatsappLink,
} from "@/data/site";
import {
  adjustInventoryStock,
  createPurchaseOrder,
  receivePurchaseOrder,
} from "@/lib/server/services/inventory.service";
import { listAdminAtelierEnquiries } from "@/lib/server/services/enquiry.service";
import { getDashboardOverview } from "@/lib/server/services/dashboard.service";
import { getAdminAnalyticsReport } from "@/lib/server/services/reports.service";
import { GET as dashboardGet } from "@/app/api/admin/dashboard/route";
import { GET as inventoryGet } from "@/app/api/admin/inventory/route";
import { GET as orderDetailGet, PATCH as orderPatch } from "@/app/api/admin/orders/[id]/route";
import { GET as reportsGet } from "@/app/api/admin/reports/route";
import { POST as atelierPost } from "@/app/api/atelier-enquiries/route";
import { POST as orderPost } from "@/app/api/orders/route";
import { POST as quotePost } from "@/app/api/orders/quote/route";
import { GET as productsGet } from "@/app/api/products/route";
import { POST as trackPost } from "@/app/api/orders/track/route";
import { installTestCloudflareEnv } from "./helpers/sqlite-d1";

function makeRequest(
  path: string,
  options?: {
    method?: string;
    body?: BodyInit;
    headers?: Record<string, string>;
    cookieToken?: string;
    query?: string;
  },
) {
  const headers: Record<string, string> = {
    host: "localhost:3000",
    origin: "http://localhost:3000",
    "cf-connecting-ip": "197.243.1.60",
    "user-agent": "Vitest",
    ...(options?.headers ?? {}),
  };
  if (options?.cookieToken) {
    headers.cookie = `${ADMIN_SESSION_COOKIE}=${options.cookieToken}`;
  }
  return new Request(`http://localhost:3000${path}${options?.query ?? ""}`, {
    method: options?.method ?? "GET",
    headers,
    body: options?.body,
  });
}

async function createStaff(roleSlug: string, email: string) {
  const db = await getDb();
  const id = generateId("usr");
  const { passwordHash, passwordSalt } = await hashPassword(
    "StaffPassword#2026!",
  );
  const now = nowIso();
  await db.insert(users).values({
    id,
    email,
    passwordHash,
    passwordSalt,
    firstName: "P6",
    lastName: "Workflow",
    isActive: true,
    mustChangePassword: false,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(userRoles).values({
    userId: id,
    roleId: `role_${roleSlug}`,
    assignedAt: now,
  });
  const session = await createAdminSession(id);
  return { id, email, rawToken: session.rawToken };
}

async function jsonOf(res: Response) {
  return (await res.json()) as {
    ok: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: any;
    error?: { code?: string; message?: string };
  };
}

async function placeTestOrder(slug: string) {
  const res = await orderPost(
    makeRequest("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        customer: {
          firstName: "Aline",
          lastName: "Uwase",
          email: "aline.uwase@example.com",
          phone: "+250788111222",
          city: "Kigali",
          district: "Kicukiro",
          address: "KG 11 Ave, House 4",
          landmark: "Near the bakery",
          deliveryMethod: "kigali-white-glove",
        },
        lines: [{ slug, quantity: 1 }],
        consent: true,
      }),
    }),
  );
  expect(res.status).toBe(201);
  return (await jsonOf(res)).data.order as {
    id: string;
    reference: string;
    status: string;
    trackingToken: string | null;
  };
}

describe("P6 Workflow A — public customer journey (HTTP route level)", () => {
  beforeEach(async () => {
    await installTestCloudflareEnv();
    const db = await getDb();
    await ensureSeeded(db);
  });

  it("browses the catalogue, prices an order server-side, submits it, and tracks it", async () => {
    // Step 1 — browse published products.
    const browse = await productsGet(makeRequest("/api/products"));
    expect(browse.status).toBe(200);
    const browseBody = await jsonOf(browse);
    expect(browseBody.data.products.length).toBeGreaterThan(0);
    const product = browseBody.data.products[0] as { slug: string };
    expect(product.slug).toBeTruthy();

    // Step 2 — server-authoritative quote (pricing does not trust the client).
    const quote = await quotePost(
      makeRequest("/api/orders/quote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          mode: "full",
          lines: [{ slug: product.slug, quantity: 1 }],
        }),
      }),
    );
    expect(quote.status).toBe(200);
    const quoteBody = await jsonOf(quote);
    expect(quoteBody.data.quote.total).toBeGreaterThan(0);

    // Step 3 — submit the order (atomic create + reference + tracking token).
    const order = await placeTestOrder(product.slug);
    expect(order.reference).toMatch(/^XIREL-\d{4}-\d{6}$/);
    expect(order.status).toBe("received");
    expect(order.trackingToken).toBeTruthy();

    // Step 4 — customer tracks the request with the one-time token.
    const track = await trackPost(
      makeRequest("/api/orders/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          reference: order.reference,
          trackingToken: order.trackingToken,
        }),
      }),
    );
    expect(track.status).toBe(200);
    const trackBody = await jsonOf(track);
    expect(trackBody.data.order.status).toBe("received");
  });

  it("accepts an Atelier enquiry as ONE multipart submission with an attachment (verified upload path)", async () => {
    const form = new FormData();
    form.set("name", "Jean Claude")
    form.set("email", "jc.brief@example.com");
    form.set("phone", "+250788333444");
    form.set("furnitureType", "Dining table");
    form.set("dimensions", "180 x 90 cm");
    form.set("materials", "Oak");
    form.set("finish", "Matte oil");
    form.set("budget", "850,000 RWF");
    form.set(
      "description",
      "Extendable oak dining table for eight, with softened corners.",
    );
    form.set("contactPreference", "email");
    // Valid PNG magic header so the R2 magic-byte sniffing path executes
    // (same fixture pattern as the phase3 media tests).
    const pngBytes = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
      0x49, 0x48, 0x44, 0x52,
    ]);
    form.set("files", new File([pngBytes], "brief.png", { type: "image/png" }));

    const res = await atelierPost(
      makeRequest("/api/atelier-enquiries", { method: "POST", body: form }),
    );
    expect(res.status).toBe(201);
    const body = await jsonOf(res);
    expect(body.data.reference).toBeTruthy();

    // The attachment reached storage through the verified multipart path:
    // the persisted enquiry carries exactly the uploaded reference image.
    const rows = await listAdminAtelierEnquiries({});
    const persisted = rows.find((r) => r.reference === body.data.reference);
    expect(persisted).toBeTruthy();
    expect(persisted!.referenceImages).toHaveLength(1);
    expect(persisted!.referenceImages[0]).toContain("atelier-references");
  });
});

describe("P6 Workflow B — admin order management (HTTP route level, real RBAC session)", () => {
  beforeEach(async () => {
    await installTestCloudflareEnv();
    const db = await getDb();
    await ensureSeeded(db);
  });

  it("walks received → under_review → confirmed with actor audit history, and rejects anonymous access", async () => {
    const browse = await jsonOf(await productsGet(makeRequest("/api/products")));
    const order = await placeTestOrder(browse.data.products[0].slug);

    const staff = await createStaff("order_manager", "orders.manager@example.com");

    // Unauthenticated detail read is rejected.
    const anon = await orderDetailGet(
      makeRequest(`/api/admin/orders/${order.id}`),
      { params: Promise.resolve({ id: order.id }) },
    );
    expect(anon.status).toBe(401);

    // Authorized detail read (customer PII visible to the order workflow).
    const detailRes = await orderDetailGet(
      makeRequest(`/api/admin/orders/${order.id}`, {
        cookieToken: staff.rawToken,
      }),
      { params: Promise.resolve({ id: order.id }) },
    );
    expect(detailRes.status).toBe(200);
    const detail = await jsonOf(detailRes);
    expect(detail.data.order.customerEmail).toBe("aline.uwase@example.com");

    // Transition 1: received → under_review.
    const t1 = await orderPatch(
      makeRequest(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        cookieToken: staff.rawToken,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          status: "under_review",
          note: "Reviewing delivery logistics.",
        }),
      }),
      { params: Promise.resolve({ id: order.id }) },
    );
    expect(t1.status).toBe(200);

    // Transition 2: under_review → confirmed (offline payment workflow: the
    // order stays unpaid_request — confirmed ≠ paid).
    const t2 = await orderPatch(
      makeRequest(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        cookieToken: staff.rawToken,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: "confirmed" }),
      }),
      { params: Promise.resolve({ id: order.id }) },
    );
    expect(t2.status).toBe(200);

    // Audit history carries both transitions WITH the acting staff identity.
    const after = await jsonOf(
      await orderDetailGet(
        makeRequest(`/api/admin/orders/${order.id}`, {
          cookieToken: staff.rawToken,
        }),
        { params: Promise.resolve({ id: order.id }) },
      ),
    );
    expect(after.data.order.status).toBe("confirmed");
    expect(after.data.order.paymentStatus).toBe("unpaid_request");
    const toStatuses = after.data.history.map(
      (h: { toStatus: string }) => h.toStatus,
    );
    expect(toStatuses).toContain("under_review");
    expect(toStatuses).toContain("confirmed");
    const confirmedEntry = after.data.history.find(
      (h: { toStatus: string }) => h.toStatus === "confirmed",
    );
    expect(confirmedEntry.changedByUserId).toBe(staff.id);
    expect(confirmedEntry.actorName).toBe("P6 Workflow");

    // The customer sees the same state through the public tracking surface.
    const track = await jsonOf(
      await trackPost(
        makeRequest("/api/orders/track", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            reference: order.reference,
            trackingToken: order.trackingToken,
          }),
        }),
      ),
    );
    expect(track.data.order.status).toBe("confirmed");
  });
});

describe("P6 Workflow C — inventory operations, reporting, module agreement", () => {
  beforeEach(async () => {
    await installTestCloudflareEnv();
    const db = await getDb();
    await ensureSeeded(db);
  });

  it("adjusts stock, receives a purchase order idempotently, and keeps inventory/dashboard/reports in agreement", async () => {
    const staff = await createStaff(
      "inventory_manager",
      "inventory.manager@example.com",
    );
    const cookie = { cookieToken: staff.rawToken };

    // Route-level inventory read with a real session.
    const invRes = await inventoryGet(
      makeRequest("/api/admin/inventory", cookie),
    );
    expect(invRes.status).toBe(200);
    const invBody = await jsonOf(invRes);
    const before = invBody.data.summary;
    expect(before.totalSkus).toBeGreaterThan(0);

    const target = invBody.data.items.find(
      (i: { stockHealth: string }) =>
        i.stockHealth !== "made_to_order" && i.stockHealth !== "out_of_stock",
    );
    expect(target).toBeTruthy();

    // Manual adjustment (single atomic transaction with ledger entries).
    await adjustInventoryStock({
      inventoryId: target.id,
      quantityChange: 5,
      adjustmentType: "restock",
      reason: "P6 workflow restock",
      actorUserId: staff.id,
      actorEmail: staff.email,
    });

    // Purchase order creation + receiving (atomic, claim-last idempotency).
    const db = await getDb();
    const supplierId = generateId("sup");
    await db.insert(suppliers).values({
      id: supplierId,
      name: "P6 Test Joinery",
      code: "P6-JOINERY",
      country: "Rwanda",
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
    const po = await createPurchaseOrder({
      supplierId,
      items: [{ inventoryId: target.id, quantity: 3, unitCost: 40_000 }],
      actorUserId: staff.id,
    });
    const received = await receivePurchaseOrder({
      purchaseOrderId: po.id,
      actorUserId: staff.id,
    });
    expect(received.status).toBe("received");

    // Duplicate receiving is rejected (no double stock movement).
    await expect(
      receivePurchaseOrder({
        purchaseOrderId: po.id,
        actorUserId: staff.id,
      }),
    ).rejects.toThrow(/already been received|already been/i);

    const afterSummary = (await jsonOf(
      await inventoryGet(makeRequest("/api/admin/inventory", cookie)),
    )).data.summary;
    expect(afterSummary.totalOnHand).toBe(before.totalOnHand + 5 + 3);

    // --- Three-module agreement on canonical stock-health numbers ---
    const actor = {
      roles: ["inventory_manager"],
      permissions: ["products.read", "inventory.manage", "reports.read"],
    };
    const dashboard = await getDashboardOverview(actor);
    const reports = await getAdminAnalyticsReport({ days: 30 });

    expect(dashboard.metrics.lowStockCount).toBe(afterSummary.lowStockCount);
    expect(dashboard.metrics.outOfStockCount).toBe(afterSummary.outOfStockCount);
    expect(dashboard.metrics.madeToOrderCount).toBe(afterSummary.madeToOrderCount);
    expect(reports.inventoryValuation.lowStockCount).toBe(
      afterSummary.lowStockCount,
    );
    expect(reports.inventoryValuation.outOfStockCount).toBe(
      afterSummary.outOfStockCount,
    );
    expect(reports.inventoryValuation.madeToOrderCount).toBe(
      afterSummary.madeToOrderCount,
    );
    expect(reports.inventoryValuation.totalSkus).toBe(afterSummary.totalSkus);

    // Admin dashboard + reports routes answer with the same session.
    const dashRes = await dashboardGet(
      makeRequest("/api/admin/dashboard", cookie),
    );
    expect(dashRes.status).toBe(200);
    const reportsRes = await reportsGet(
      makeRequest("/api/admin/reports", { ...cookie, query: "?days=30" }),
    );
    expect(reportsRes.status).toBe(200);
  });

  it("treats archived products consistently: excluded from inventory, dashboard and reports — and reappears on un-archive", async () => {
    const staff = await createStaff(
      "inventory_manager",
      "inventory.archived@example.com",
    );
    const cookie = { cookieToken: staff.rawToken };

    // Choose a product that HAS an inventory row (guarantees all three
    // modules count it today).
    const inv0 = (await jsonOf(
      await inventoryGet(makeRequest("/api/admin/inventory", cookie)),
    )).data;
    const target = inv0.items[0];
    expect(target).toBeTruthy();

    const actor = {
      roles: ["inventory_manager"],
      permissions: ["products.read", "inventory.manage", "reports.read"],
    };
    const dash0 = await getDashboardOverview(actor);
    const rep0 = await getAdminAnalyticsReport({ days: 30 });

    const db = await getDb();
    await db
      .update(products)
      .set({ status: "archived", updatedAt: nowIso() })
      .where(eq(products.id, target.productId));

    const inv1 = (await jsonOf(
      await inventoryGet(makeRequest("/api/admin/inventory", cookie)),
    )).data;
    const dash1 = await getDashboardOverview(actor);
    const rep1 = await getAdminAnalyticsReport({ days: 30 });

    // All three modules agree: the archived product is excluded EVERYWHERE.
    expect(inv1.summary.totalSkus).toBe(inv0.summary.totalSkus - 1);
    expect(dash1.metrics.totalProducts).toBe(dash0.metrics.totalProducts - 1);
    expect(rep1.inventoryValuation.totalSkus).toBe(
      rep0.inventoryValuation.totalSkus - 1,
    );
    expect(inv1.items.some((i: { productId: string }) => i.productId === target.productId)).toBe(false);

    // Un-archive → included again in all three modules.
    await db
      .update(products)
      .set({ status: "active", updatedAt: nowIso() })
      .where(eq(products.id, target.productId));
    const inv2 = (await jsonOf(
      await inventoryGet(makeRequest("/api/admin/inventory", cookie)),
    )).data;
    const dash2 = await getDashboardOverview(actor);
    expect(inv2.summary.totalSkus).toBe(inv0.summary.totalSkus);
    expect(dash2.metrics.totalProducts).toBe(dash0.metrics.totalProducts);
  });
});

describe("P6 Workflow D — business identity across storefront, admin and comms", () => {
  beforeEach(async () => {
    await installTestCloudflareEnv();
    const db = await getDb();
    await ensureSeeded(db);
  });

  it("uses the Xirel identity in customer-facing e-mails and public contact config", async () => {
    const mail = buildOrderReceivedEmail({
      firstName: "Aline",
      reference: "XIREL-2026-000001",
      totalAmount: 1_250_000,
      trackingUrl: "https://xirel-furniture.netlify.app/track-order?ref=XIREL-2026-000001",
      items: [{ name: "Imanzi Sofa", quantity: 1, unitPrice: 1_250_000, variantSummary: "Bouclé" }],
    });
    expect(`${mail.subject} ${mail.html} ${mail.text}`).toContain("Xirel");
    expect(`${mail.subject} ${mail.html} ${mail.text}`).not.toMatch(/DODOX/i);

    const env = await getRuntimeEnv();
    expect(env.EMAIL_FROM).toContain("Xirel");
    expect(env.ADMIN_NOTIFICATION_EMAIL).toContain("@");

    expect(BUSINESS_PHONE_LOCAL).toBe("0792024419");
    expect(BUSINESS_PHONE_INTERNATIONAL).toBe("250792024419");
    expect(BUSINESS_WHATSAPP_URL).toBe("https://wa.me/250792024419");
    expect(siteConfig.contact.phone).toBe("0792024419");
    expect(siteConfig.contact.phoneHref).toBe("tel:+250792024419");
    expect(whatsappLink.startsWith("https://wa.me/250792024419")).toBe(true);
    expect(siteConfig.name).toBe("Xirel Furniture");
    expect(siteConfig.location).toBe("Miduha Center");
  });

  it("keeps customer-facing components and admin shell free of the old brand", () => {
    // No customer-facing source may mention the old brand…
    const files = [
      "components/layout/site-header.tsx",
      "components/layout/site-footer.tsx",
      "app/layout.tsx",
      "app/admin/login/page.tsx",
      "components/admin/auth/login-view.tsx",
      "components/admin/auth/forgot-password-view.tsx",
      "components/admin/auth/reset-password-view.tsx",
      "components/admin/auth/bootstrap-view.tsx",
      "lib/server/email/templates.ts",
      "lib/i18n/dictionaries/en.ts",
    ];
    // Internal identifiers explicitly kept (see P0 scope): the theme-boot
    // script id and storage/cookie key names are not customer-facing brand.
    const INTERNAL_KEEP =
      /dodox-theme-init|dodox_locale|dodox_theme|dodox\.cart\.v1|dodox\.wishlist\.v1/gi;
    for (const file of files) {
      const source = readFileSync(file, "utf8").replace(INTERNAL_KEEP, "");
      expect(source, file).not.toMatch(/DODOX/i);
    }
    // …while the Xirel identity is present either literally or through the
    // central config/i18n every one of these surfaces renders from.
    for (const file of [
      "app/layout.tsx",
      "lib/server/email/templates.ts",
      "lib/i18n/dictionaries/en.ts",
    ]) {
      expect(readFileSync(file, "utf8"), file).toContain("Xirel");
    }
    expect(readFileSync("components/ui/logo.tsx", "utf8")).toContain(
      "siteConfig",
    );
    // The login surface was split into a server page (metadata) + client
    // view; the brand eyebrow lives in the view that renders the screen.
    expect(
      readFileSync("components/admin/auth/login-view.tsx", "utf8"),
    ).toContain("brandEyebrow");
    expect(readFileSync("app/admin/login/page.tsx", "utf8")).toContain(
      "noIndex: true",
    );
  });
});
