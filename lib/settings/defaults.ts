import {
  careProtection as seedCareProtection,
  privilegeThreshold as seedPrivilegeThreshold,
  siteConfig,
} from "@/data/site";

export interface CanonicalSettingDefinition {
  key: string;
  value: unknown;
  groupName: string;
  label: string;
  isPublic: boolean;
}

export interface VatConfigSetting {
  rateBps: number;
  pricesIncludeVat: boolean;
  ownerVerificationNote: string;
}

export interface DeliveryConfigSetting {
  kigaliWhiteGloveFee: number;
  regionalCourierFee: number;
  regionalQuotedAfterReview: boolean;
  privilegeThreshold: number;
  careProtectionPrice: number;
  careProtectionTitle: string;
  careProtectionDescription: string;
}

export interface SocialLinksSetting {
  instagram: string;
  pinterest: string;
}

export interface SeoDefaultsSetting {
  defaultTitle: string;
  titleSuffix: string;
  defaultDescription: string;
  ogImage: string;
}

export interface AnnouncementBannerSetting {
  enabled: boolean;
  messages: string[];
  mobileMessage: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface OperationalAlertsSetting {
  adminNotificationEmail: string;
  notifyOnNewOrder: boolean;
  notifyOnAtelierEnquiry: boolean;
  notifyOnContactMessage: boolean;
  defaultLowStockThreshold: number;
}

export const DEFAULT_VAT_CONFIG: VatConfigSetting = {
  rateBps: 1800,
  pricesIncludeVat: true,
  ownerVerificationNote:
    "Default 18% (1800 bps) migrated from frontend demonstration; verify legal applicability with tax counsel before production.",
};

export const DEFAULT_DELIVERY_CONFIG: DeliveryConfigSetting = {
  kigaliWhiteGloveFee: 0,
  regionalCourierFee: 0,
  regionalQuotedAfterReview: true,
  privilegeThreshold: seedPrivilegeThreshold,
  careProtectionPrice: seedCareProtection.price,
  careProtectionTitle: seedCareProtection.title,
  careProtectionDescription: seedCareProtection.description,
};

export const DEFAULT_SOCIAL_LINKS: SocialLinksSetting = {
  instagram: siteConfig.social.instagram,
  pinterest: siteConfig.social.pinterest,
};

export const DEFAULT_SEO_DEFAULTS: SeoDefaultsSetting = {
  defaultTitle: siteConfig.title,
  titleSuffix: siteConfig.name,
  defaultDescription: siteConfig.description,
  ogImage: "/images/hero/hero-living-room.jpg",
};

export const DEFAULT_ANNOUNCEMENT_BANNER: AnnouncementBannerSetting = {
  enabled: true,
  messages: [...siteConfig.announcement],
  mobileMessage: "Complimentary Kigali white-glove delivery",
  ctaLabel: "Visit the Miduha Center showroom",
  ctaHref: "/contact",
};

export const DEFAULT_OPERATIONAL_ALERTS: OperationalAlertsSetting = {
  adminNotificationEmail: siteConfig.contact.email,
  notifyOnNewOrder: true,
  notifyOnAtelierEnquiry: true,
  notifyOnContactMessage: true,
  defaultLowStockThreshold: 2,
};

export const DEFAULT_SITE_SETTINGS: readonly CanonicalSettingDefinition[] = [
  {
    key: "store_name",
    value: siteConfig.name,
    groupName: "general",
    label: "Store Name",
    isPublic: true,
  },
  {
    key: "logo_url",
    value: "/icon.svg",
    groupName: "general",
    label: "Brand Logo URL",
    isPublic: true,
  },
  {
    key: "contact_email",
    value: siteConfig.contact.email,
    groupName: "contact",
    label: "Concierge Email",
    isPublic: true,
  },
  {
    key: "contact_phone",
    value: siteConfig.contact.phone,
    groupName: "contact",
    label: "Concierge Telephone",
    isPublic: true,
  },
  {
    key: "whatsapp_number",
    value: siteConfig.contact.whatsappNumber,
    groupName: "contact",
    label: "WhatsApp Number",
    isPublic: true,
  },
  {
    key: "showroom_address",
    value: siteConfig.contact.showroomAddress,
    groupName: "contact",
    label: "Showroom Address",
    isPublic: true,
  },
  {
    key: "showroom_hours",
    value: siteConfig.contact.showroomHours,
    groupName: "contact",
    label: "Showroom Opening Hours",
    isPublic: true,
  },
  {
    key: "social_links",
    value: DEFAULT_SOCIAL_LINKS,
    groupName: "social",
    label: "Social Media Profiles",
    isPublic: true,
  },
  {
    key: "currency",
    value: "RWF",
    groupName: "commerce",
    label: "Store Currency (ISO 4217)",
    isPublic: true,
  },
  {
    key: "vat_rate_bps",
    value: DEFAULT_VAT_CONFIG.rateBps,
    groupName: "commerce",
    label: "VAT Rate (Basis Points)",
    isPublic: true,
  },
  {
    key: "vat_config",
    value: DEFAULT_VAT_CONFIG,
    groupName: "commerce",
    label: "VAT Configuration",
    isPublic: true,
  },
  {
    key: "privilege_threshold",
    value: DEFAULT_DELIVERY_CONFIG.privilegeThreshold,
    groupName: "commerce",
    label: "Complimentary White-Glove Threshold (RWF)",
    isPublic: true,
  },
  {
    key: "care_protection_price",
    value: DEFAULT_DELIVERY_CONFIG.careProtectionPrice,
    groupName: "commerce",
    label: "Care & Protection Fee (RWF)",
    isPublic: true,
  },
  {
    key: "delivery_config",
    value: DEFAULT_DELIVERY_CONFIG,
    groupName: "commerce",
    label: "Delivery & Care Protection Settings",
    isPublic: true,
  },
  {
    key: "order_reference_prefix",
    value: "XIREL",
    groupName: "commerce",
    label: "Order Reference Prefix",
    isPublic: false,
  },
  {
    key: "operational_alerts",
    value: DEFAULT_OPERATIONAL_ALERTS,
    groupName: "operations",
    label: "Operational Alerts & Thresholds",
    isPublic: false,
  },
  {
    key: "seo_defaults",
    value: DEFAULT_SEO_DEFAULTS,
    groupName: "seo",
    label: "Default SEO Metadata",
    isPublic: true,
  },
  {
    key: "announcement_banner",
    value: DEFAULT_ANNOUNCEMENT_BANNER,
    groupName: "content",
    label: "Top Announcement Bar",
    isPublic: true,
  },
] as const;

export const CANONICAL_SETTING_KEYS = new Set(
  DEFAULT_SITE_SETTINGS.map((item) => item.key),
);

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

function asNonEmptyString(val: unknown, fallback: string): string {
  if (typeof val === "string" && val.trim().length > 0) {
    return val;
  }
  return fallback;
}

function asStringAllowEmpty(val: unknown, fallback: string): string {
  return typeof val === "string" ? val : fallback;
}

function asNonNegativeInt(val: unknown, fallback: number): number {
  const num = typeof val === "number" ? val : Number(val);
  if (Number.isFinite(num) && num >= 0) {
    return Math.round(num);
  }
  return fallback;
}

function asBoolean(val: unknown, fallback: boolean): boolean {
  if (typeof val === "boolean") return val;
  if (val === "true") return true;
  if (val === "false") return false;
  return fallback;
}

export interface SiteSettingsFormValues {
  // Showroom & Concierge Contact
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  showroomAddress: string;
  showroomHours: string;
  instagramUrl: string;
  pinterestUrl: string;

  // Rwanda VAT Configuration
  vatRateBps: number;
  pricesIncludeVat: boolean;
  vatVerificationNote: string;

  // White-Glove Delivery & Care Protection
  privilegeThreshold: number;
  kigaliWhiteGloveFee: number;
  regionalCourierFee: number;
  regionalQuotedAfterReview: boolean;
  careProtectionPrice: number;
  careProtectionTitle: string;
  careProtectionDescription: string;

  // Operational Alerts
  adminNotificationEmail: string;
  notifyOnNewOrder: boolean;
  notifyOnAtelierEnquiry: boolean;
  notifyOnContactMessage: boolean;
  defaultLowStockThreshold: number;

  // Storefront, Announcement & SEO Defaults
  storeName: string;
  logoUrl: string;
  currency: string;
  orderReferencePrefix: string;
  announcementEnabled: boolean;
  announcementMessagesText: string;
  announcementMobileMessage: string;
  announcementCtaLabel: string;
  announcementCtaHref: string;
  seoDefaultTitle: string;
  seoTitleSuffix: string;
  seoDefaultDescription: string;
  seoOgImage: string;
}

export function createDefaultSettingsFormValues(): SiteSettingsFormValues {
  return {
    contactEmail: siteConfig.contact.email,
    contactPhone: siteConfig.contact.phone,
    whatsappNumber: siteConfig.contact.whatsappNumber,
    showroomAddress: siteConfig.contact.showroomAddress,
    showroomHours: siteConfig.contact.showroomHours,
    instagramUrl: DEFAULT_SOCIAL_LINKS.instagram,
    pinterestUrl: DEFAULT_SOCIAL_LINKS.pinterest,

    vatRateBps: DEFAULT_VAT_CONFIG.rateBps,
    pricesIncludeVat: DEFAULT_VAT_CONFIG.pricesIncludeVat,
    vatVerificationNote: DEFAULT_VAT_CONFIG.ownerVerificationNote,

    privilegeThreshold: DEFAULT_DELIVERY_CONFIG.privilegeThreshold,
    kigaliWhiteGloveFee: DEFAULT_DELIVERY_CONFIG.kigaliWhiteGloveFee,
    regionalCourierFee: DEFAULT_DELIVERY_CONFIG.regionalCourierFee,
    regionalQuotedAfterReview:
      DEFAULT_DELIVERY_CONFIG.regionalQuotedAfterReview,
    careProtectionPrice: DEFAULT_DELIVERY_CONFIG.careProtectionPrice,
    careProtectionTitle: DEFAULT_DELIVERY_CONFIG.careProtectionTitle,
    careProtectionDescription:
      DEFAULT_DELIVERY_CONFIG.careProtectionDescription,

    adminNotificationEmail: DEFAULT_OPERATIONAL_ALERTS.adminNotificationEmail,
    notifyOnNewOrder: DEFAULT_OPERATIONAL_ALERTS.notifyOnNewOrder,
    notifyOnAtelierEnquiry: DEFAULT_OPERATIONAL_ALERTS.notifyOnAtelierEnquiry,
    notifyOnContactMessage: DEFAULT_OPERATIONAL_ALERTS.notifyOnContactMessage,
    defaultLowStockThreshold:
      DEFAULT_OPERATIONAL_ALERTS.defaultLowStockThreshold,

    storeName: siteConfig.name,
    logoUrl: "/icon.svg",
    currency: "RWF",
    orderReferencePrefix: "XIREL",
    announcementEnabled: DEFAULT_ANNOUNCEMENT_BANNER.enabled,
    announcementMessagesText: DEFAULT_ANNOUNCEMENT_BANNER.messages.join("\n"),
    announcementMobileMessage: DEFAULT_ANNOUNCEMENT_BANNER.mobileMessage,
    announcementCtaLabel: DEFAULT_ANNOUNCEMENT_BANNER.ctaLabel,
    announcementCtaHref: DEFAULT_ANNOUNCEMENT_BANNER.ctaHref,
    seoDefaultTitle: DEFAULT_SEO_DEFAULTS.defaultTitle,
    seoTitleSuffix: DEFAULT_SEO_DEFAULTS.titleSuffix,
    seoDefaultDescription: DEFAULT_SEO_DEFAULTS.defaultDescription,
    seoOgImage: DEFAULT_SEO_DEFAULTS.ogImage,
  };
}

function tryParseJsonIfString(val: unknown): unknown {
  if (typeof val !== "string") return val;
  const trimmed = val.trim();
  if (
    (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
    (trimmed.startsWith("[") && trimmed.endsWith("]"))
  ) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return val;
    }
  }
  return val;
}

export function hydrateSettingsFormValues(
  items: ReadonlyArray<{ key: string; value: unknown }>,
): SiteSettingsFormValues {
  const defaults = createDefaultSettingsFormValues();
  if (!items || items.length === 0) {
    return defaults;
  }

  const map = new Map<string, unknown>();
  for (const item of items) {
    map.set(item.key, tryParseJsonIfString(item.value));
  }

  const vatObj = isRecord(map.get("vat_config")) ? map.get("vat_config") as Record<string, unknown> : {};
  const delivObj = isRecord(map.get("delivery_config"))
    ? (map.get("delivery_config") as Record<string, unknown>)
    : {};
  const socialObj = isRecord(map.get("social_links"))
    ? (map.get("social_links") as Record<string, unknown>)
    : {};
  const seoObj = isRecord(map.get("seo_defaults"))
    ? (map.get("seo_defaults") as Record<string, unknown>)
    : {};
  const bannerObj = isRecord(map.get("announcement_banner"))
    ? (map.get("announcement_banner") as Record<string, unknown>)
    : {};
  const alertsObj = isRecord(map.get("operational_alerts"))
    ? (map.get("operational_alerts") as Record<string, unknown>)
    : {};

  const resolvedVatRateBps = map.has("vat_rate_bps")
    ? asNonNegativeInt(map.get("vat_rate_bps"), defaults.vatRateBps)
    : asNonNegativeInt(vatObj.rateBps, defaults.vatRateBps);

  const resolvedPrivilegeThreshold = map.has("privilege_threshold")
    ? asNonNegativeInt(
        map.get("privilege_threshold"),
        defaults.privilegeThreshold,
      )
    : asNonNegativeInt(
        delivObj.privilegeThreshold,
        defaults.privilegeThreshold,
      );

  const resolvedCarePrice = map.has("care_protection_price")
    ? asNonNegativeInt(
        map.get("care_protection_price"),
        defaults.careProtectionPrice,
      )
    : asNonNegativeInt(
        delivObj.careProtectionPrice,
        defaults.careProtectionPrice,
      );

  const bannerMessages = Array.isArray(bannerObj.messages)
    ? bannerObj.messages
        .filter((m): m is string => typeof m === "string" && m.trim().length > 0)
        .join("\n")
    : defaults.announcementMessagesText;

  return {
    contactEmail: asNonEmptyString(
      map.get("contact_email"),
      defaults.contactEmail,
    ),
    contactPhone: asNonEmptyString(
      map.get("contact_phone"),
      defaults.contactPhone,
    ),
    whatsappNumber: asNonEmptyString(
      map.get("whatsapp_number"),
      defaults.whatsappNumber,
    ),
    showroomAddress: asNonEmptyString(
      map.get("showroom_address"),
      defaults.showroomAddress,
    ),
    showroomHours: asNonEmptyString(
      map.get("showroom_hours"),
      defaults.showroomHours,
    ),
    instagramUrl: asStringAllowEmpty(
      socialObj.instagram,
      defaults.instagramUrl,
    ),
    pinterestUrl: asStringAllowEmpty(
      socialObj.pinterest,
      defaults.pinterestUrl,
    ),

    vatRateBps: resolvedVatRateBps,
    pricesIncludeVat: asBoolean(
      vatObj.pricesIncludeVat,
      defaults.pricesIncludeVat,
    ),
    vatVerificationNote: asStringAllowEmpty(
      vatObj.ownerVerificationNote,
      defaults.vatVerificationNote,
    ),

    privilegeThreshold: resolvedPrivilegeThreshold,
    kigaliWhiteGloveFee: asNonNegativeInt(
      delivObj.kigaliWhiteGloveFee,
      defaults.kigaliWhiteGloveFee,
    ),
    regionalCourierFee: asNonNegativeInt(
      delivObj.regionalCourierFee,
      defaults.regionalCourierFee,
    ),
    regionalQuotedAfterReview: asBoolean(
      delivObj.regionalQuotedAfterReview,
      defaults.regionalQuotedAfterReview,
    ),
    careProtectionPrice: resolvedCarePrice,
    careProtectionTitle: asNonEmptyString(
      delivObj.careProtectionTitle,
      defaults.careProtectionTitle,
    ),
    careProtectionDescription: asNonEmptyString(
      delivObj.careProtectionDescription,
      defaults.careProtectionDescription,
    ),

    adminNotificationEmail: asNonEmptyString(
      alertsObj.adminNotificationEmail,
      asNonEmptyString(map.get("contact_email"), defaults.adminNotificationEmail),
    ),
    notifyOnNewOrder: asBoolean(
      alertsObj.notifyOnNewOrder,
      defaults.notifyOnNewOrder,
    ),
    notifyOnAtelierEnquiry: asBoolean(
      alertsObj.notifyOnAtelierEnquiry,
      defaults.notifyOnAtelierEnquiry,
    ),
    notifyOnContactMessage: asBoolean(
      alertsObj.notifyOnContactMessage,
      defaults.notifyOnContactMessage,
    ),
    defaultLowStockThreshold: asNonNegativeInt(
      alertsObj.defaultLowStockThreshold,
      defaults.defaultLowStockThreshold,
    ),

    storeName: asNonEmptyString(map.get("store_name"), defaults.storeName),
    logoUrl: asNonEmptyString(map.get("logo_url"), defaults.logoUrl),
    currency: asNonEmptyString(map.get("currency"), defaults.currency).toUpperCase(),
    orderReferencePrefix: asNonEmptyString(
      map.get("order_reference_prefix"),
      defaults.orderReferencePrefix,
    ).toUpperCase(),
    announcementEnabled: asBoolean(
      bannerObj.enabled,
      defaults.announcementEnabled,
    ),
    announcementMessagesText:
      bannerMessages || defaults.announcementMessagesText,
    announcementMobileMessage: asNonEmptyString(
      bannerObj.mobileMessage,
      defaults.announcementMobileMessage,
    ),
    announcementCtaLabel: asStringAllowEmpty(
      bannerObj.ctaLabel,
      defaults.announcementCtaLabel,
    ),
    announcementCtaHref: asStringAllowEmpty(
      bannerObj.ctaHref,
      defaults.announcementCtaHref,
    ),
    seoDefaultTitle: asNonEmptyString(
      seoObj.defaultTitle,
      defaults.seoDefaultTitle,
    ),
    seoTitleSuffix: asNonEmptyString(
      seoObj.titleSuffix,
      defaults.seoTitleSuffix,
    ),
    seoDefaultDescription: asNonEmptyString(
      seoObj.defaultDescription,
      defaults.seoDefaultDescription,
    ),
    seoOgImage: asNonEmptyString(seoObj.ogImage, defaults.seoOgImage),
  };
}

export function serializeSettingsFormToUpdates(
  form: SiteSettingsFormValues,
): CanonicalSettingDefinition[] {
  const vatRateBps = Math.min(10000, Math.max(0, Math.round(form.vatRateBps)));
  const privilegeThreshold = Math.max(0, Math.round(form.privilegeThreshold));
  const kigaliWhiteGloveFee = Math.max(0, Math.round(form.kigaliWhiteGloveFee));
  const regionalCourierFee = Math.max(0, Math.round(form.regionalCourierFee));
  const careProtectionPrice = Math.max(0, Math.round(form.careProtectionPrice));
  const defaultLowStockThreshold = Math.max(
    0,
    Math.round(form.defaultLowStockThreshold),
  );

  const parsedMessages = form.announcementMessagesText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const vatConfig: VatConfigSetting = {
    rateBps: vatRateBps,
    pricesIncludeVat: form.pricesIncludeVat,
    ownerVerificationNote: form.vatVerificationNote.trim(),
  };

  const deliveryConfig: DeliveryConfigSetting = {
    kigaliWhiteGloveFee,
    regionalCourierFee,
    regionalQuotedAfterReview: form.regionalQuotedAfterReview,
    privilegeThreshold,
    careProtectionPrice,
    careProtectionTitle: form.careProtectionTitle.trim(),
    careProtectionDescription: form.careProtectionDescription.trim(),
  };

  const socialLinks: SocialLinksSetting = {
    instagram: form.instagramUrl.trim(),
    pinterest: form.pinterestUrl.trim(),
  };

  const operationalAlerts: OperationalAlertsSetting = {
    adminNotificationEmail: form.adminNotificationEmail.trim(),
    notifyOnNewOrder: form.notifyOnNewOrder,
    notifyOnAtelierEnquiry: form.notifyOnAtelierEnquiry,
    notifyOnContactMessage: form.notifyOnContactMessage,
    defaultLowStockThreshold,
  };

  const seoDefaults: SeoDefaultsSetting = {
    defaultTitle: form.seoDefaultTitle.trim(),
    titleSuffix: form.seoTitleSuffix.trim(),
    defaultDescription: form.seoDefaultDescription.trim(),
    ogImage: form.seoOgImage.trim(),
  };

  const announcementBanner: AnnouncementBannerSetting = {
    enabled: form.announcementEnabled,
    messages:
      parsedMessages.length > 0
        ? parsedMessages
        : [...DEFAULT_ANNOUNCEMENT_BANNER.messages],
    mobileMessage: form.announcementMobileMessage.trim(),
    ctaLabel: form.announcementCtaLabel.trim(),
    ctaHref: form.announcementCtaHref.trim(),
  };

  return [
    {
      key: "store_name",
      value: form.storeName.trim(),
      groupName: "general",
      label: "Store Name",
      isPublic: true,
    },
    {
      key: "logo_url",
      value: form.logoUrl.trim(),
      groupName: "general",
      label: "Brand Logo URL",
      isPublic: true,
    },
    {
      key: "contact_email",
      value: form.contactEmail.trim(),
      groupName: "contact",
      label: "Concierge Email",
      isPublic: true,
    },
    {
      key: "contact_phone",
      value: form.contactPhone.trim(),
      groupName: "contact",
      label: "Concierge Telephone",
      isPublic: true,
    },
    {
      key: "whatsapp_number",
      value: form.whatsappNumber.replace(/[^\d+]/g, "").replace(/^\+/, ""),
      groupName: "contact",
      label: "WhatsApp Number",
      isPublic: true,
    },
    {
      key: "showroom_address",
      value: form.showroomAddress.trim(),
      groupName: "contact",
      label: "Showroom Address",
      isPublic: true,
    },
    {
      key: "showroom_hours",
      value: form.showroomHours.trim(),
      groupName: "contact",
      label: "Showroom Opening Hours",
      isPublic: true,
    },
    {
      key: "social_links",
      value: socialLinks,
      groupName: "social",
      label: "Social Media Profiles",
      isPublic: true,
    },
    {
      key: "currency",
      value: form.currency.trim().toUpperCase(),
      groupName: "commerce",
      label: "Store Currency (ISO 4217)",
      isPublic: true,
    },
    {
      key: "vat_rate_bps",
      value: vatRateBps,
      groupName: "commerce",
      label: "VAT Rate (Basis Points)",
      isPublic: true,
    },
    {
      key: "vat_config",
      value: vatConfig,
      groupName: "commerce",
      label: "VAT Configuration",
      isPublic: true,
    },
    {
      key: "privilege_threshold",
      value: privilegeThreshold,
      groupName: "commerce",
      label: "Complimentary White-Glove Threshold (RWF)",
      isPublic: true,
    },
    {
      key: "care_protection_price",
      value: careProtectionPrice,
      groupName: "commerce",
      label: "Care & Protection Fee (RWF)",
      isPublic: true,
    },
    {
      key: "delivery_config",
      value: deliveryConfig,
      groupName: "commerce",
      label: "Delivery & Care Protection Settings",
      isPublic: true,
    },
    {
      key: "order_reference_prefix",
      value: form.orderReferencePrefix
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9-]/g, ""),
      groupName: "commerce",
      label: "Order Reference Prefix",
      isPublic: false,
    },
    {
      key: "operational_alerts",
      value: operationalAlerts,
      groupName: "operations",
      label: "Operational Alerts & Thresholds",
      isPublic: false,
    },
    {
      key: "seo_defaults",
      value: seoDefaults,
      groupName: "seo",
      label: "Default SEO Metadata",
      isPublic: true,
    },
    {
      key: "announcement_banner",
      value: announcementBanner,
      groupName: "content",
      label: "Top Announcement Bar",
      isPublic: true,
    },
  ];
}
