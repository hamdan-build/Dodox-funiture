import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { GET as getSettingsRoute, PUT as putSettingsRoute } from "@/app/api/admin/settings/route";
import { createAdminSession } from "@/lib/server/auth/session";
import { getDb } from "@/lib/server/db/client";
import { siteSettings } from "@/lib/server/db/schema";
import { ensureSeeded } from "@/lib/server/db/seed";
import { ValidationError } from "@/lib/server/errors";
import { createOrderRequest } from "@/lib/server/services/order.service";
import { calculateAuthoritativeOrderQuote } from "@/lib/server/services/pricing.service";
import {
  listAdminSiteSettings,
  updateAdminSiteSettings,
} from "@/lib/server/services/settings.service";
import { createAdminStaffAccount } from "@/lib/server/services/staff.service";
import {
  CANONICAL_SETTING_KEYS,
  createDefaultSettingsFormValues,
  hydrateSettingsFormValues,
  serializeSettingsFormToUpdates,
} from "@/lib/settings/defaults";
import { installTestCloudflareEnv } from "./helpers/sqlite-d1";

describe("Site & Atelier Settings — Full Regression & Persistence Suite", () => {
  beforeEach(() => {
    installTestCloudflareEnv();
  });

  it("recovers and populates all canonical settings even when site_settings starts completely empty", async () => {
    const db = await getDb();
    await ensureSeeded(db);

    // Simulate an existing migrated D1 database whose site_settings table is empty
    await db.delete(siteSettings);
    const emptyRows = await db.select().from(siteSettings);
    expect(emptyRows.length).toBe(0);

    // Calling listAdminSiteSettings must self-heal and return all 18 canonical settings
    const items = await listAdminSiteSettings();
    expect(items.length).toBeGreaterThanOrEqual(CANONICAL_SETTING_KEYS.size);
    for (const key of CANONICAL_SETTING_KEYS) {
      expect(items.some((entry) => entry.key === key)).toBe(true);
    }

    // Client hydration from an empty array must also produce full non-empty defaults
    const fallbackHydrated = hydrateSettingsFormValues([]);
    expect(fallbackHydrated.storeName).toBe("DODOX Furniture");
    expect(fallbackHydrated.contactEmail).toBe("concierge@dodox.rw");
    expect(fallbackHydrated.vatRateBps).toBe(1800);
    expect(fallbackHydrated.careProtectionPrice).toBe(65000);
    expect(fallbackHydrated.orderReferencePrefix).toBe("DODOX");
  });

  it("saves full form configuration via /api/admin/settings for an existing administrator account, persists on reload, and updates live RWF pricing & order prefix", async () => {
    const adminStaff = await createAdminStaffAccount({
      email: "admin@dodox.rw",
      firstName: "Amina",
      lastName: "Uwimana",
      password: "StrongAdminPassword123!",
      roleSlug: "administrator",
      actorRoles: ["super_admin"],
    });
    const session = await createAdminSession(adminStaff.id);
    const cookieHeader = `dodox_admin_session=${encodeURIComponent(session.rawToken)}`;

    // 1. GET /api/admin/settings with existing administrator session
    const getReq1 = new Request("http://localhost:3000/api/admin/settings", {
      method: "GET",
      headers: {
        cookie: cookieHeader,
        "X-Requested-With": "dodox-admin",
      },
    });
    const getRes1 = await getSettingsRoute(getReq1);
    expect(getRes1.status).toBe(200);
    const payload1 = (await getRes1.json()) as {
      ok: boolean;
      data: { items: Array<{ key: string; value: unknown }> };
    };
    expect(payload1.ok).toBe(true);
    expect(payload1.data.items.length).toBeGreaterThanOrEqual(
      CANONICAL_SETTING_KEYS.size,
    );

    // 2. Hydrate into form state, modify every section, serialize, and PUT /api/admin/settings
    const form = hydrateSettingsFormValues(payload1.data.items);
    form.contactEmail = "nyarutarama@dodox.rw";
    form.contactPhone = "+250 788 555 111";
    form.showroomHours = "Monday – Saturday, 08:30 – 19:30";
    form.vatRateBps = 1500; // 15%
    form.pricesIncludeVat = true;
    form.privilegeThreshold = 3_000_000;
    form.careProtectionPrice = 95_000;
    form.adminNotificationEmail = "alerts@dodox.rw";
    form.notifyOnNewOrder = true;
    form.defaultLowStockThreshold = 4;
    form.storeName = "DODOX Kigali Atelier";
    form.orderReferencePrefix = "DXKGL";
    form.announcementMobileMessage = "Visit KG 9 Ave Nyarutarama showroom";

    const updates = serializeSettingsFormToUpdates(form);
    const putReq = new Request("http://localhost:3000/api/admin/settings", {
      method: "PUT",
      headers: {
        cookie: cookieHeader,
        "Content-Type": "application/json",
        Origin: "http://localhost:3000",
        Host: "localhost:3000",
        "X-Requested-With": "dodox-admin",
      },
      body: JSON.stringify({ updates }),
    });
    const putRes = await putSettingsRoute(putReq);
    expect(putRes.status).toBe(200);

    // 3. Reload GET /api/admin/settings and verify persisted values
    const getReq2 = new Request("http://localhost:3000/api/admin/settings", {
      method: "GET",
      headers: {
        cookie: cookieHeader,
        "X-Requested-With": "dodox-admin",
      },
    });
    const getRes2 = await getSettingsRoute(getReq2);
    expect(getRes2.status).toBe(200);
    const payload2 = (await getRes2.json()) as {
      ok: boolean;
      data: { items: Array<{ key: string; value: unknown }> };
    };
    const reloadedForm = hydrateSettingsFormValues(payload2.data.items);

    expect(reloadedForm.contactEmail).toBe("nyarutarama@dodox.rw");
    expect(reloadedForm.contactPhone).toBe("+250 788 555 111");
    expect(reloadedForm.showroomHours).toBe("Monday – Saturday, 08:30 – 19:30");
    expect(reloadedForm.vatRateBps).toBe(1500);
    expect(reloadedForm.privilegeThreshold).toBe(3_000_000);
    expect(reloadedForm.careProtectionPrice).toBe(95_000);
    expect(reloadedForm.adminNotificationEmail).toBe("alerts@dodox.rw");
    expect(reloadedForm.defaultLowStockThreshold).toBe(4);
    expect(reloadedForm.storeName).toBe("DODOX Kigali Atelier");
    expect(reloadedForm.orderReferencePrefix).toBe("DXKGL");
    expect(reloadedForm.announcementMobileMessage).toBe(
      "Visit KG 9 Ave Nyarutarama showroom",
    );

    // 4. Verify live authoritative checkout quote & order reference reflect saved settings
    const quote = await calculateAuthoritativeOrderQuote({
      lines: [
        {
          slug: "imanzi-sculptural-boucle-sofa",
          quantity: 1,
          selections: [],
        },
      ],
      careProtection: true,
    });
    expect(quote.vatRateBps).toBe(1500);
    expect(quote.careProtectionFee).toBe(95_000);

    const createdOrder = await createOrderRequest({
      customer: {
        firstName: "Jean",
        lastName: "Mugabo",
        email: "jean@kigali.rw",
        phone: "+250 788 222 333",
        city: "Kigali",
        district: "Gasabo",
        address: "KG 12 Ave, Nyarutarama",
        deliveryMethod: "kigali-white-glove",
      },
      lines: [
        {
          slug: "imanzi-sculptural-boucle-sofa",
          quantity: 1,
          selections: [],
        },
      ],
      careProtection: true,
    });
    expect(createdOrder.reference).toMatch(/^DXKGL-\d{4}-\d{6}$/);
  });

  it("prevents overwriting required settings with empty strings and enforces settings.manage RBAC", async () => {
    await ensureSeeded(await getDb());

    await expect(
      updateAdminSiteSettings({
        updates: [{ key: "store_name", value: "   " }],
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    // Verify existing store_name was NOT overwritten
    const db = await getDb();
    const row = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, "store_name"))
      .limit(1);
    expect(JSON.parse(row[0]!.valueJson)).toBe("DODOX Furniture");

    // Verify a staff user without settings.manage (e.g., store_manager) receives 403 Forbidden
    const manager = await createAdminStaffAccount({
      email: "manager@dodox.rw",
      firstName: "Eric",
      lastName: "Ndayisaba",
      password: "StrongManagerPassword123!",
      roleSlug: "store_manager",
      actorRoles: ["super_admin"],
    });
    const managerSession = await createAdminSession(manager.id);
    const forbiddenRes = await getSettingsRoute(
      new Request("http://localhost:3000/api/admin/settings", {
        method: "GET",
        headers: {
          cookie: `dodox_admin_session=${encodeURIComponent(managerSession.rawToken)}`,
          "X-Requested-With": "dodox-admin",
        },
      }),
    );
    expect(forbiddenRes.status).toBe(403);

    // Verify default form helper produces complete non-empty state
    const defaults = createDefaultSettingsFormValues();
    expect(defaults.storeName.length).toBeGreaterThan(0);
  });
});
