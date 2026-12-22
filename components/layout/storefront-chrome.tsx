"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useI18n } from "@/components/providers/i18n-provider";

/**
 * Conditionally wraps public storefront chrome (announcement bar, header, footer,
 * mobile tab bar, cart/search drawers) so `/admin/*` renders its own clean back-office layout.
 */
export function StorefrontChrome({
  announcement,
  header,
  footer,
  overlays,
  jsonLdScript,
  children,
}: {
  announcement: ReactNode;
  header: ReactNode;
  footer: ReactNode;
  overlays: ReactNode;
  jsonLdScript?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { dict } = useI18n();
  const isAdminRoute = pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-accent focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-widest focus:text-fg-on-accent"
      >
        {dict.nav.skipToContent}
      </a>
      {announcement}
      {header}
      <main id="main" className="min-h-[60vh] pb-20 lg:pb-0">
        {children}
      </main>
      {footer}
      {overlays}
      {jsonLdScript}
    </>
  );
}
