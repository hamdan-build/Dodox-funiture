"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useI18n } from "@/components/providers/i18n-provider";

/** One-shot viewport reveals for [data-reveal] sections (reference motion). */
function useSectionReveals(pathname: string) {
  useEffect(() => {
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    if (!nodes.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((node) => node.setAttribute("data-revealed", ""));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-revealed", "");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [pathname]);
}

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
  useSectionReveals(pathname ?? "");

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
