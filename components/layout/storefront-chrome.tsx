"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useI18n } from "@/components/providers/i18n-provider";

/** One-shot viewport reveals for [data-reveal] sections (reference motion). */
function useSectionReveals(pathname: string) {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const reveal = (node: Element) => {
      node.setAttribute("data-revealed", "");
    };

    // Elements already on screen are never hidden — only sections below the
    // fold get armed, so a hydration re-render or a failed observer can never
    // leave visible content invisible.
    const viewportBottom = () => window.innerHeight * 0.92;

    const observer = prefersReducedMotion
      ? null
      : new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                reveal(entry.target);
                observer?.unobserve(entry.target);
              }
            }
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
        );

    const bind = () => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>(
          "[data-reveal]:not([data-reveal-bound])",
        ),
      );
      for (const node of nodes) {
        node.setAttribute("data-reveal-bound", "");
        if (!observer || node.getBoundingClientRect().top < viewportBottom()) {
          reveal(node);
          continue;
        }
        node.setAttribute("data-reveal-armed", "");
        observer.observe(node);
      }
    };

    bind();
    // Hydration repairs (and client-rendered lists) mount new nodes late;
    // keep binding them so nothing is stranded unobserved.
    const mutations = new MutationObserver(() => bind());
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer?.disconnect();
      mutations.disconnect();
    };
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
