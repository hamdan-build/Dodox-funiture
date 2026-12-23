import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { SearchOverlay } from "@/components/layout/search-overlay";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { StorefrontChrome } from "@/components/layout/storefront-chrome";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { ToastRegion } from "@/components/ui/toast-region";
import { StoreHydrator } from "@/components/store-hydrator";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { I18nProvider } from "@/components/providers/i18n-provider";
import { siteConfig } from "@/data/site";
import { LOCALE_DEFINITIONS } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/i18n/server";
import { organizationJsonLd } from "@/lib/seo";
import { THEME_INIT_SCRIPT } from "@/lib/theme/config";
import { getRequestThemePreference } from "@/lib/theme/server";
import { cn } from "@/lib/utils";

const inter = localFont({
  src: "../public/fonts/inter-var.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
});

const cormorant = localFont({
  src: [
    {
      path: "../public/fonts/cormorant-garamond-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/cormorant-garamond-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/cormorant-garamond-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/fonts/cormorant-garamond-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "../public/fonts/cormorant-garamond-latin-500-italic.woff2",
      weight: "500",
      style: "italic",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  keywords: [
    "furniture Kigali",
    "Rwanda furniture",
    "handcrafted furniture",
    "luxury furniture Rwanda",
    "Xirel Furniture",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: "/images/hero/hero-living-room.jpg",
        width: 1672,
        height: 941,
        alt: "A warm Kigali living room furnished with Xirel pieces",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: ["/images/hero/hero-living-room.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  category: "shopping",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3efe5" },
    { media: "(prefers-color-scheme: dark)", color: "#171512" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [locale, themePreference] = await Promise.all([
    getRequestLocale(),
    getRequestThemePreference(),
  ]);
  const htmlLang = LOCALE_DEFINITIONS[locale].htmlLang;

  return (
    <html
      lang={htmlLang}
      data-theme={themePreference}
      className={cn(
        themePreference === "dark" && "dark",
        inter.variable,
        cormorant.variable,
      )}
      suppressHydrationWarning
    >
      <head>
        <script
          id="xirel-theme-init"
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body>
        <ThemeProvider initialTheme={themePreference}>
          <I18nProvider initialLocale={locale}>
            <StorefrontChrome
              announcement={<AnnouncementBar />}
              header={<SiteHeader />}
              footer={<SiteFooter />}
              overlays={
                <>
                  <MobileTabBar />
                  <CartDrawer />
                  <SearchOverlay />
                  <MobileNav />
                </>
              }
              jsonLdScript={
                <script
                  type="application/ld+json"
                  dangerouslySetInnerHTML={{
                    __html: JSON.stringify(organizationJsonLd),
                  }}
                />
              }
            >
              {children}
            </StorefrontChrome>
            {/* Restores persisted cart/wishlist after mount (stores use
                skipHydration so SSR and the first client render both show the
                empty state — no hydration mismatch). */}
            <StoreHydrator />
            <ToastRegion />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
