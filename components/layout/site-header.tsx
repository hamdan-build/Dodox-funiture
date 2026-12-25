"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { useI18n } from "@/components/providers/i18n-provider";
import { useMounted } from "@/hooks/use-mounted";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";
import { useWishlistStore } from "@/store/wishlist";
import { getCategoryNavItems } from "@/data/categories";
import { translateCategoryNavLabel } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
}

function DesktopNavLinks({
  items,
  overHero,
}: {
  items: NavItem[];
  overHero: boolean;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isActive = (href: string) => {
    if (href === "/shop") {
      return pathname === "/shop" && !searchParams.get("category");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {items.map((item) => {
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "relative whitespace-nowrap py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-150 ease-out",
              overHero
                ? active
                  ? "text-cream"
                  : "text-cream/75 hover:text-cream"
                : active
                  ? "text-fg-primary"
                  : "text-fg-secondary hover:text-fg-primary",
            )}
          >
            {item.label}
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-x-0 -bottom-0.5 h-px origin-left transition-transform duration-300 ease-out",
                overHero ? "bg-cream" : "bg-accent",
                active ? "scale-x-100" : "scale-x-0",
              )}
            />
          </Link>
        );
      })}
    </>
  );
}

/** True once the page has scrolled past the hero overhang (reference behavior). */
function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        setScrolled(window.scrollY > threshold);
        frame = 0;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [threshold]);
  return scrolled;
}

export function SiteHeader() {
  const { dict, f } = useI18n();
  const mounted = useMounted();
  const pathname = usePathname();
  const scrolled = useScrolled();
  const itemCount = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );
  const wishlistCount = useWishlistStore((state) => state.items.length);

  const setCartOpen = useUiStore((state) => state.setCartOpen);
  const setSearchOpen = useUiStore((state) => state.setSearchOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  const count = mounted ? itemCount : 0;
  const savedCount = mounted ? wishlistCount : 0;

  // Reference: on the photographic home hero the header floats transparent;
  // everywhere else (and after any scroll) it is a solid, borderless bar.
  const overHero = pathname === "/" && !scrolled;

  // Category links derive from the authoritative category data so the
  // header can never drift from the canonical slugs.
  const categoryLinks = getCategoryNavItems((slug) =>
    translateCategoryNavLabel(dict, slug),
  ).flatMap((item) =>
    item.label ? [{ label: item.label, href: item.href }] : [],
  );

  const navItems: NavItem[] = [
    { label: dict.nav.allFurniture, href: "/shop" },
    ...categoryLinks,
    { label: dict.nav.atelier, href: "/custom-atelier" },
    { label: dict.nav.journal, href: "/journal" },
    { label: dict.nav.about, href: "/about" },
    { label: dict.nav.contact, href: "/contact" },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-40 h-16 transition-colors duration-200 ease-out",
        overHero
          ? "bg-transparent"
          : "bg-bg-header",
      )}
    >
      <div className="container-shell flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className={cn(
              "flex h-10 w-10 items-center justify-center transition-colors duration-150 ease-out hover:bg-bg-hover xl:hidden",
              overHero && "text-cream hover:bg-cream/10 hover:text-cream",
            )}
            aria-label={dict.nav.openNavAria}
          >
            <Menu size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <Logo />
        </div>

        <nav
          aria-label={dict.nav.primaryNavAria}
          className="hidden items-center gap-4 xl:flex 2xl:gap-6"
        >
          <Suspense
            fallback={navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-fg-secondary"
              >
                {item.label}
              </Link>
            ))}
          >
            <DesktopNavLinks items={navItems} overHero={overHero} />
          </Suspense>
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <div className="hidden items-center sm:flex">
            <LanguageSwitcher compact />
            <ThemeSwitcher />
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className={cn(
              "flex h-10 w-10 items-center justify-center transition-colors hover:bg-bg-hover hover:text-accent",
              overHero && "text-cream hover:bg-cream/10 hover:text-cream",
            )}
            aria-label={dict.nav.searchCollectionAria}
          >
            <Search size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>

          <Link
            href="/wishlist"
            className={cn(
              "relative flex h-10 w-10 items-center justify-center transition-colors hover:bg-bg-hover hover:text-accent",
              overHero && "text-cream hover:bg-cream/10 hover:text-cream",
            )}
            aria-label={f(dict.nav.wishlistCountAria, { count: savedCount })}
          >
            <Heart size={18} strokeWidth={1.5} aria-hidden="true" />
            {savedCount > 0 ? (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-fg-on-accent">
                {savedCount}
              </span>
            ) : null}
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className={cn(
              "relative flex h-10 items-center gap-2 px-2.5 transition-colors hover:bg-bg-hover hover:text-accent",
              overHero && "text-cream hover:bg-cream/10 hover:text-cream",
            )}
            aria-label={f(dict.nav.bagCountAria, { count })}
          >
            <ShoppingBag size={18} strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden text-[13px] font-medium md:inline">
              {dict.nav.bagShort}
            </span>
            {count > 0 ? (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-fg-on-accent">
                {count}
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </header>
  );
}
