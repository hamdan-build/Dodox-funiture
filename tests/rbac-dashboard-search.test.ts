import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { hashPassword } from "@/lib/server/auth/password";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSession,
} from "@/lib/server/auth/session";
import { getDb } from "@/lib/server/db/client";
import { userRoles, users } from "@/lib/server/db/schema";
import { ForbiddenError } from "@/lib/server/errors";
import { generateId, nowIso } from "@/lib/server/ids";
import {
  createAdminNotification,
  listAdminNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/server/services/audit.service";
import {
  getDashboardOverview,
  globalAdminSearch,
} from "@/lib/server/services/dashboard.service";
import { bootstrapFirstSuperAdmin } from "@/lib/server/auth/bootstrap";
import { installTestCloudflareEnv } from "./helpers/sqlite-d1";
import { GET as dashboardGet } from "@/app/api/admin/dashboard/route";
import { GET as searchGet } from "@/app/api/admin/search/route";
import { GET as notificationsGet } from "@/app/api/admin/notifications/route";
import { PATCH as notificationsPatch } from "@/app/api/admin/notifications/route";

function makeRequest(
  path: string,
  options?: { method?: string; cookieToken?: string; query?: string },
) {
  const headers = new Headers({
    host: "localhost:3000",
    origin: "http://localhost:3000",
    "cf-connecting-ip": "197.243.1.50",
    "user-agent": "Vitest",
  });
  if (options?.cookieToken) {
    headers.set("cookie", `${ADMIN_SESSION_COOKIE}=${options.cookieToken}`);
  }
  const url = `http://localhost:3000${path}${options?.query ?? ""}`;
  return new Request(url, { method: options?.method ?? "GET", headers });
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
    firstName: "Staff",
    lastName: roleSlug,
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

describe("Phase 1 — RBAC Repair & Sensitive-Data Protection", () => {
  beforeEach(() => {
    installTestCloudflareEnv({
      ADMIN_BOOTSTRAP_TOKEN: "test-bootstrap-token-minimum-24-chars",
    });
  });

  it("rejects unauthenticated access to dashboard, search and notifications at the route boundary", async () => {
    const dash = await dashboardGet(makeRequest("/api/admin/dashboard"));
    expect(dash.status).toBe(401);

    const search = await searchGet(
      makeRequest("/api/admin/search", { query: "?q=sofa" }),
    );
    expect(search.status).toBe(401);

    const list = await notificationsGet(makeRequest("/api/admin/notifications"));
    expect(list.status).toBe(401);

    const patch = await notificationsPatch(
      makeRequest("/api/admin/notifications", {
        method: "PATCH",
      }),
    );
    expect(patch.status).toBe(401);
  });

  it("scopes dashboard sections to granular permissions and never leaks unauthorized data", async () => {
    await bootstrapFirstSuperAdmin({
      bootstrapToken: "test-bootstrap-token-minimum-24-chars",
      firstName: "Super",
      lastName: "Admin",
      email: "super@xirel.rw",
      password: "KigaliAtelier#2026!",
    });
    const editor = await createStaff("content_editor", "editor@xirel.rw");
    const support = await createStaff("customer_support", "support@xirel.rw");

    // Content editor: products.read only among dashboard sections.
    const editorView = await getDashboardOverview({
      roles: ["content_editor"],
      permissions: ["products.read", "content.manage", "media.manage"],
    });
    expect(editorView.visibility).toEqual({
      orders: false,
      customers: false,
      catalog: true,
      inventory: false,
      enquiries: false,
    });
    expect(editorView.recentOrders).toEqual([]);
    expect(editorView.recentEnquiries).toEqual([]);
    expect(editorView.metrics.totalOrders).toBe(0);
    expect(editorView.metrics.totalCustomers).toBe(0);
    expect(editorView.metrics.totalProducts).toBeGreaterThanOrEqual(0);

    // Customer support: orders + customers + enquiries, no catalogue/stock.
    const supportView = await getDashboardOverview({
      roles: ["customer_support"],
      permissions: [
        "products.read",
        "orders.read",
        "customers.read",
        "customers.update",
        "enquiries.manage",
      ],
    });
    expect(supportView.visibility.orders).toBe(true);
    expect(supportView.visibility.customers).toBe(true);
    expect(supportView.visibility.enquiries).toBe(true);
    expect(supportView.visibility.inventory).toBe(false);

    // A role with no dashboard-relevant permission is refused outright.
    await expect(
      getDashboardOverview({
        roles: ["content_editor"],
        permissions: ["content.manage"],
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);

    // Route level: editor receives visibility-flagged data, never PII.
    const dashRes = await dashboardGet(
      makeRequest("/api/admin/dashboard", { cookieToken: editor.rawToken }),
    );
    expect(dashRes.status).toBe(200);
    const payload = (await dashRes.json()) as {
      ok: boolean;
      data: {
        visibility: Record<string, boolean>;
        recentOrders: unknown[];
        recentEnquiries: unknown[];
      };
    };
    expect(payload.data.visibility.orders).toBe(false);
    expect(payload.data.recentOrders).toEqual([]);
    expect(payload.data.recentEnquiries).toEqual([]);

    // Customer support route: orders visible, with customer email present
    // because they hold customers.read as well.
    const supportDash = await dashboardGet(
      makeRequest("/api/admin/dashboard", { cookieToken: support.rawToken }),
    );
    expect(supportDash.status).toBe(200);
    const supportPayload = (await supportDash.json()) as {
      data: {
        recentOrders: { customerEmail: string | null }[];
      };
    };
    for (const order of supportPayload.data.recentOrders) {
      expect(typeof order.customerEmail).toBe("string");
    }

    // orders.read without customers.read must strip the customer email.
    const ordersOnly = await getDashboardOverview({
      roles: ["synthetic"],
      permissions: ["orders.read"],
    });
    expect(ordersOnly.visibility.orders).toBe(true);
    expect(ordersOnly.visibility.customers).toBe(false);
    for (const order of ordersOnly.recentOrders) {
      expect(order.customerEmail).toBeNull();
    }
  });

  it("limits global search to authorized resource types and sanitizes input", async () => {
    await bootstrapFirstSuperAdmin({
      bootstrapToken: "test-bootstrap-token-minimum-24-chars",
      firstName: "Super",
      lastName: "Admin",
      email: "super2@xirel.rw",
      password: "KigaliAtelier#2026!",
    });

    // Seed searchable data: an order (creates a customer) plus enquiries.
    const { createOrderRequest } = await import(
      "@/lib/server/services/order.service"
    );
    await createOrderRequest({
      customer: {
        firstName: "Searchable",
        lastName: "Customer",
        email: "searchable.customer@kigali.rw",
        phone: "+250 788 999 111",
        city: "Kigali",
        district: "Gasabo",
        address: "KG 1 Ave",
        deliveryMethod: "kigali-white-glove",
      },
      lines: [
        {
          slug: "imanzi-sculptural-boucle-sofa",
          quantity: 1,
          selections: [],
        },
      ],
      careProtection: false,
    });

    // Content editor: products only — no orders, customers or enquiries.
    const editorResults = await globalAdminSearch(
      {
        roles: ["content_editor"],
        permissions: ["products.read", "content.manage", "media.manage"],
      },
      "searchable.customer@kigali.rw",
    );
    expect(editorResults.customers).toEqual([]);
    expect(editorResults.orders).toEqual([]);
    expect(editorResults.enquiries).toEqual([]);

    const productResults = await globalAdminSearch(
      {
        roles: ["content_editor"],
        permissions: ["products.read", "content.manage", "media.manage"],
      },
      "sofa",
    );
    expect(productResults.products.length).toBeGreaterThan(0);
    expect(productResults.products.length).toBeLessThanOrEqual(5);

    // Customer support: customers (with email/phone) and orders allowed.
    const supportResults = await globalAdminSearch(
      {
        roles: ["customer_support"],
        permissions: [
          "products.read",
          "orders.read",
          "customers.read",
          "customers.update",
          "enquiries.manage",
        ],
      },
      "searchable.customer@kigali.rw",
    );
    expect(supportResults.customers.length).toBeGreaterThan(0);
    expect(supportResults.customers[0]!.email).toBe(
      "searchable.customer@kigali.rw",
    );
    expect(supportResults.orders.length).toBeGreaterThan(0);

    // No dashboard-relevant permission → explicit 403 semantics.
    await expect(
      globalAdminSearch(
        { roles: ["synthetic"], permissions: ["content.manage"] },
        "anything",
      ),
    ).rejects.toBeInstanceOf(ForbiddenError);

    // LIKE wildcards are stripped rather than honoured.
    const wildcard = await globalAdminSearch(
      {
        roles: ["customer_support"],
        permissions: ["orders.read", "customers.read"],
      },
      "%%%%",
    );
    expect(wildcard.orders).toEqual([]);
    expect(wildcard.customers).toEqual([]);

    // Route level: editor cannot receive customer PII via /admin/search.
    const editor = await createStaff("content_editor", "editor2@xirel.rw");
    const res = await searchGet(
      makeRequest("/api/admin/search", {
        cookieToken: editor.rawToken,
        query: "?q=searchable",
      }),
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      data: { customers: unknown[]; orders: unknown[]; enquiries: unknown[] };
    };
    expect(body.data.customers).toEqual([]);
    expect(body.data.orders).toEqual([]);
    expect(body.data.enquiries).toEqual([]);
  });

  it("keeps personal notifications isolated while sharing team notifications", async () => {
    const { ensureSeeded } = await import("@/lib/server/db/seed");
    await ensureSeeded(await getDb());
    const userA = await createStaff("content_editor", "notif.a@xirel.rw");
    const userB = await createStaff("customer_support", "notif.b@xirel.rw");

    await createAdminNotification({
      recipientUserId: null,
      category: "order",
      title: "Team-wide alert",
      body: "Shared with every staff member.",
    });
    await createAdminNotification({
      recipientUserId: userA.id,
      category: "system",
      title: "Personal alert for A",
      body: "Only A should see this.",
    });

    const listA = await listAdminNotifications(userA.id, 25);
    const listB = await listAdminNotifications(userB.id, 25);
    expect(listA.map((n) => n.title).sort()).toEqual([
      "Personal alert for A",
      "Team-wide alert",
    ]);
    expect(listB.map((n) => n.title)).toEqual(["Team-wide alert"]);

    // B marks everything read → shared becomes read, A's personal untouched.
    await markAllNotificationsRead(userB.id);
    const afterB = await listAdminNotifications(userA.id, 25);
    const personalA = afterB.find((n) => n.title === "Personal alert for A")!;
    const shared = afterB.find((n) => n.title === "Team-wide alert")!;
    expect(personalA.isRead).toBe(false);
    expect(shared.isRead).toBe(true);

    // B cannot mark A's personal notification read directly.
    await markNotificationRead(personalA.id, userB.id);
    const afterAttempt = await listAdminNotifications(userA.id, 25);
    expect(
      afterAttempt.find((n) => n.id === personalA.id)!.isRead,
    ).toBe(false);

    // A can mark their own personal notification read.
    await markNotificationRead(personalA.id, userA.id);
    const afterOwn = await listAdminNotifications(userA.id, 25);
    expect(afterOwn.find((n) => n.id === personalA.id)!.isRead).toBe(true);

    // Route level: B's list response never contains A's personal item.
    const res = await notificationsGet(
      makeRequest("/api/admin/notifications", { cookieToken: userB.rawToken }),
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      data: { notifications: { title: string; recipientUserId?: string | null }[] };
    };
    expect(
      body.data.notifications.some((n) => n.title === "Personal alert for A"),
    ).toBe(false);
  });

  it("requires authentication for protected admin routes (authenticated customer access)", async () => {
    // A session-less request is rejected before any permission check.
    for (const path of [
      "/api/admin/dashboard",
      "/api/admin/search?q=anything",
      "/api/admin/notifications",
    ]) {
      const res = await (path.startsWith("/api/admin/search")
        ? searchGet(makeRequest("/api/admin/search", { query: "?q=anything" }))
        : path.endsWith("notifications")
          ? notificationsGet(makeRequest(path))
          : dashboardGet(makeRequest(path)));
      expect(res.status).toBe(401);
    }

    // Sanity: an authenticated super admin passes.
    await bootstrapFirstSuperAdmin({
      bootstrapToken: "test-bootstrap-token-minimum-24-chars",
      firstName: "Root",
      lastName: "Admin",
      email: "root@xirel.rw",
      password: "KigaliAtelier#2026!",
    });
    const db = await getDb();
    const root = await db
      .select()
      .from(users)
      .where(eq(users.email, "root@xirel.rw"))
      .limit(1);
    expect(root[0]).toBeDefined();
    const session = await createAdminSession(root[0]!.id);
    const res = await dashboardGet(
      makeRequest("/api/admin/dashboard", { cookieToken: session.rawToken }),
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { data: { visibility: Record<string, boolean> } };
    expect(body.data.visibility.orders).toBe(true);
    expect(body.data.visibility.inventory).toBe(true);
  });
});
