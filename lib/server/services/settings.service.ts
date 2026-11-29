import { asc, eq } from "drizzle-orm";
import {
  DEFAULT_DELIVERY_CONFIG,
  DEFAULT_OPERATIONAL_ALERTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_VAT_CONFIG,
  type OperationalAlertsSetting,
} from "@/lib/settings/defaults";
import { getDb, type DbClient } from "@/lib/server/db/client";
import { ensureSeeded, ensureSiteSettingsSeeded } from "@/lib/server/db/seed";
import { siteSettings, users } from "@/lib/server/db/schema";
import { ValidationError } from "@/lib/server/errors";
import { nowIso } from "@/lib/server/ids";
import { sanitizeText } from "@/lib/server/security/sanitize";
import { recordActivityLog } from "@/lib/server/services/audit.service";

export interface SiteSettingEntry {
  key: string;
  value: unknown;
  groupName: string;
  label: string;
  isPublic: boolean;
  updatedAt: string;
}

function parseStoredValue(rawJson: string): unknown {
  try {
    return JSON.parse(rawJson);
  } catch {
    return rawJson;
  }
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

export async function getOperationalAlertsSetting(
  db: DbClient,
  fallbackEmail?: string,
): Promise<OperationalAlertsSetting> {
  const rows = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, "operational_alerts"))
    .limit(1);

  const fallback =
    fallbackEmail?.trim() || DEFAULT_OPERATIONAL_ALERTS.adminNotificationEmail;
  if (!rows[0]) {
    return {
      ...DEFAULT_OPERATIONAL_ALERTS,
      adminNotificationEmail: fallback,
    };
  }

  const parsed = parseStoredValue(rows[0].valueJson);
  if (!isPlainObject(parsed)) {
    return {
      ...DEFAULT_OPERATIONAL_ALERTS,
      adminNotificationEmail: fallback,
    };
  }

  return {
    adminNotificationEmail:
      typeof parsed.adminNotificationEmail === "string" &&
      parsed.adminNotificationEmail.trim().length > 0
        ? parsed.adminNotificationEmail.trim()
        : fallback,
    notifyOnNewOrder:
      typeof parsed.notifyOnNewOrder === "boolean"
        ? parsed.notifyOnNewOrder
        : DEFAULT_OPERATIONAL_ALERTS.notifyOnNewOrder,
    notifyOnAtelierEnquiry:
      typeof parsed.notifyOnAtelierEnquiry === "boolean"
        ? parsed.notifyOnAtelierEnquiry
        : DEFAULT_OPERATIONAL_ALERTS.notifyOnAtelierEnquiry,
    notifyOnContactMessage:
      typeof parsed.notifyOnContactMessage === "boolean"
        ? parsed.notifyOnContactMessage
        : DEFAULT_OPERATIONAL_ALERTS.notifyOnContactMessage,
    defaultLowStockThreshold:
      typeof parsed.defaultLowStockThreshold === "number" &&
      Number.isFinite(parsed.defaultLowStockThreshold) &&
      parsed.defaultLowStockThreshold >= 0
        ? Math.round(parsed.defaultLowStockThreshold)
        : DEFAULT_OPERATIONAL_ALERTS.defaultLowStockThreshold,
  };
}

export async function getOrderReferencePrefix(db: DbClient): Promise<string> {
  const rows = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, "order_reference_prefix"))
    .limit(1);

  if (!rows[0]) return "DODOX";
  const parsed = parseStoredValue(rows[0].valueJson);
  if (typeof parsed === "string") {
    const cleaned = parsed
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, "");
    if (cleaned.length >= 2) return cleaned;
  }
  return "DODOX";
}

export async function listAdminSiteSettings(): Promise<SiteSettingEntry[]> {
  const db = await getDb();
  await ensureSeeded(db);
  await ensureSiteSettingsSeeded(db);

  const rows = await db
    .select()
    .from(siteSettings)
    .orderBy(asc(siteSettings.groupName), asc(siteSettings.key));

  const storedByKey = new Map<string, SiteSettingEntry>();
  for (const r of rows) {
    storedByKey.set(r.key, {
      key: r.key,
      value: parseStoredValue(r.valueJson),
      groupName: r.groupName,
      label: r.label,
      isPublic: r.isPublic,
      updatedAt: r.updatedAt,
    });
  }

  const now = nowIso();
  const merged: SiteSettingEntry[] = [];

  // Always guarantee every canonical setting is present with stored D1 value or default
  for (const def of DEFAULT_SITE_SETTINGS) {
    const existing = storedByKey.get(def.key);
    if (existing) {
      merged.push(existing);
      storedByKey.delete(def.key);
    } else {
      merged.push({
        key: def.key,
        value: def.value,
        groupName: def.groupName,
        label: def.label,
        isPublic: def.isPublic,
        updatedAt: now,
      });
    }
  }

  // Append any custom keys stored in D1
  for (const extra of storedByKey.values()) {
    merged.push(extra);
  }

  return merged;
}

const REQUIRED_NON_EMPTY_STRING_KEYS = new Set([
  "store_name",
  "logo_url",
  "contact_email",
  "contact_phone",
  "whatsapp_number",
  "showroom_address",
  "showroom_hours",
  "currency",
  "order_reference_prefix",
]);

export async function updateAdminSiteSettings(params: {
  updates: {
    key: string;
    value: unknown;
    groupName?: string;
    label?: string;
    isPublic?: boolean;
  }[];
  actorUserId?: string | null;
  actorEmail?: string | null;
}) {
  const db = await getDb();
  await ensureSeeded(db);
  await ensureSiteSettingsSeeded(db);
  const now = nowIso();

  let validActorId: string | null = null;
  if (params.actorUserId) {
    const u = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, params.actorUserId))
      .limit(1);
    validActorId = u[0]?.id ?? null;
  }

  const normalizedUpdates = new Map<
    string,
    {
      key: string;
      value: unknown;
      groupName?: string;
      label?: string;
      isPublic?: boolean;
    }
  >();

  for (const item of params.updates) {
    const key = sanitizeText(item.key, 80).replace(/[^a-z0-9_.-]/gi, "_");
    if (!key) continue;
    if (item.value === undefined || item.value === null) {
      continue;
    }
    if (REQUIRED_NON_EMPTY_STRING_KEYS.has(key)) {
      if (typeof item.value !== "string" || item.value.trim().length === 0) {
        throw new ValidationError(
          `Setting "${key}" cannot be empty.`,
        );
      }
    }
    normalizedUpdates.set(key, {
      key,
      value: typeof item.value === "string" ? item.value.trim() : item.value,
      groupName: item.groupName,
      label: item.label,
      isPublic: item.isPublic,
    });
  }

  if (normalizedUpdates.size === 0) {
    throw new ValidationError("Provide at least one valid setting to update.");
  }

  // Keep flat pricing keys and structured config objects synchronized
  const currentRows = await db.select().from(siteSettings);
  const currentMap = new Map(
    currentRows.map((r) => [r.key, parseStoredValue(r.valueJson)]),
  );

  const hasVatFlat = normalizedUpdates.has("vat_rate_bps");
  const hasVatObj = normalizedUpdates.has("vat_config");
  if (hasVatObj) {
    const obj = normalizedUpdates.get("vat_config")!.value;
    if (isPlainObject(obj) && typeof obj.rateBps === "number" && !hasVatFlat) {
      normalizedUpdates.set("vat_rate_bps", {
        key: "vat_rate_bps",
        value: Math.min(10000, Math.max(0, Math.round(obj.rateBps))),
        groupName: "commerce",
        label: "VAT Rate (Basis Points)",
        isPublic: true,
      });
    }
  } else if (hasVatFlat) {
    const rawRate = Number(normalizedUpdates.get("vat_rate_bps")!.value);
    if (Number.isFinite(rawRate) && rawRate >= 0) {
      const existingVat = isPlainObject(currentMap.get("vat_config"))
        ? (currentMap.get("vat_config") as Record<string, unknown>)
        : { ...DEFAULT_VAT_CONFIG };
      normalizedUpdates.set("vat_config", {
        key: "vat_config",
        value: {
          ...DEFAULT_VAT_CONFIG,
          ...existingVat,
          rateBps: Math.min(10000, Math.round(rawRate)),
        },
        groupName: "commerce",
        label: "VAT Configuration",
        isPublic: true,
      });
    }
  }

  const hasPrivFlat = normalizedUpdates.has("privilege_threshold");
  const hasCareFlat = normalizedUpdates.has("care_protection_price");
  const hasDelivObj = normalizedUpdates.has("delivery_config");
  if (hasDelivObj) {
    const obj = normalizedUpdates.get("delivery_config")!.value;
    if (isPlainObject(obj)) {
      if (typeof obj.privilegeThreshold === "number" && !hasPrivFlat) {
        normalizedUpdates.set("privilege_threshold", {
          key: "privilege_threshold",
          value: Math.max(0, Math.round(obj.privilegeThreshold)),
          groupName: "commerce",
          label: "Complimentary White-Glove Threshold (RWF)",
          isPublic: true,
        });
      }
      if (typeof obj.careProtectionPrice === "number" && !hasCareFlat) {
        normalizedUpdates.set("care_protection_price", {
          key: "care_protection_price",
          value: Math.max(0, Math.round(obj.careProtectionPrice)),
          groupName: "commerce",
          label: "Care & Protection Fee (RWF)",
          isPublic: true,
        });
      }
    }
  } else if (hasPrivFlat || hasCareFlat) {
    const existingDeliv = isPlainObject(currentMap.get("delivery_config"))
      ? (currentMap.get("delivery_config") as Record<string, unknown>)
      : { ...DEFAULT_DELIVERY_CONFIG };
    const nextDeliv: Record<string, unknown> = {
      ...DEFAULT_DELIVERY_CONFIG,
      ...existingDeliv,
    };
    if (hasPrivFlat) {
      const p = Number(normalizedUpdates.get("privilege_threshold")!.value);
      if (Number.isFinite(p) && p >= 0) {
        nextDeliv.privilegeThreshold = Math.round(p);
      }
    }
    if (hasCareFlat) {
      const c = Number(normalizedUpdates.get("care_protection_price")!.value);
      if (Number.isFinite(c) && c >= 0) {
        nextDeliv.careProtectionPrice = Math.round(c);
      }
    }
    normalizedUpdates.set("delivery_config", {
      key: "delivery_config",
      value: nextDeliv,
      groupName: "commerce",
      label: "Delivery & Care Protection Settings",
      isPublic: true,
    });
  }

  for (const item of normalizedUpdates.values()) {
    const existing = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, item.key))
      .limit(1);

    const valueJson = JSON.stringify(item.value);
    if (existing[0]) {
      await db
        .update(siteSettings)
        .set({
          valueJson,
          groupName: item.groupName
            ? sanitizeText(item.groupName, 40)
            : existing[0].groupName,
          label: item.label
            ? sanitizeText(item.label, 120)
            : existing[0].label,
          isPublic:
            item.isPublic !== undefined ? item.isPublic : existing[0].isPublic,
          updatedByUserId: validActorId,
          updatedAt: now,
        })
        .where(eq(siteSettings.key, item.key));
    } else {
      await db.insert(siteSettings).values({
        key: item.key,
        valueJson,
        groupName: sanitizeText(item.groupName ?? "general", 40),
        label: sanitizeText(item.label ?? item.key, 120),
        isPublic: item.isPublic ?? true,
        updatedByUserId: validActorId,
        updatedAt: now,
      });
    }
  }

  await recordActivityLog({
    actorUserId: validActorId,
    actorEmail: params.actorEmail ?? null,
    action: "settings.update",
    resourceType: "site_settings",
    summary: `Updated ${normalizedUpdates.size} website configuration setting(s)`,
    after: Array.from(normalizedUpdates.keys()),
  });

  return listAdminSiteSettings();
}
