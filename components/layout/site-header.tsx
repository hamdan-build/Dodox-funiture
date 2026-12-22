"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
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

function DesktopNavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const category = searchParams.get("category");

  const isActive = (href: string) => {
    if (href.startsWith("/shop?category=")) {
      const slug = href.split("category=")[1];
      return pathname === "/shop" && category === slug;
    }
    if (href === "/shop") {
      return pathname === "/shop" && !category;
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
              "relative py-1 text-[10.5px] font-medium uppercase tracking-[0.15em] transition-colors",
              active
                ? "text-fg-primary"
                : "text-fg-secondary hover:text-fg-primary",
            )}
          >
            {item.label}
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-x-0 -bottom-0.5 h-px bg-accent transition-transform duration-300",
                active ? "scale-x-100" : "scale-x-0",
              )}
            />
          </Link>
        );
      })}
    </>
  );
}

export function SiteHeader() {
  const { dict, f } = useI18n();
  const mounted = useMounted();
  const itemCount = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );
  const wishlistCount = useWishlistStore((state) => state.items.length);

  const setCartOpen = useUiStore((state) => state.setCartOpen);
  const setSearchOpen = useUiStore((state) => state.setSearchOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  const count = mounted ? itemCount : 0;
  const savedCount = mounted ? wishlistCount : 0;

  // Category links are derived from the authoritative category data so the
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
    <header className="sticky top-0 z-40 border-b border-border-default/80 bg-bg-header/95 backdrop-blur-md">
      <div className="container-shell flex h-[74px] items-center justify-between gap-3 sm:h-[82px]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="flex h-10 w-10 items-center justify-center border border-border-default text-fg-primary transition-colors hover:bg-bg-hover xl:hidden"
            aria-label={dict.nav.openNavAria}
          >
            <Menu size={17} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <Logo />
        </div>

        <nav
          aria-label={dict.nav.primaryNavAria}
          className="hidden items-center gap-4 2xl:gap-6 xl:flex"
        >
          <Suspense
            fallback={navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="py-1 text-[10.5px] font-medium uppercase tracking-[0.15em] text-fg-secondary"
              >
                {item.label}
              </Link>
            ))}
          >
            <DesktopNavLinks items={navItems} />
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
            className="flex h-10 w-10 items-center justify-center rounded-sm text-fg-primary transition-colors hover:bg-bg-hover hover:text-accent"
            aria-label={dict.nav.searchCollectionAria}
          >
            <Search size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>

          <Link
            href="/wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-sm text-fg-primary transition-colors hover:bg-bg-hover hover:text-accent"
            aria-label={f(dict.nav.wishlistCountAria, { count: savedCount })}
          >
            <Heart size={18} strokeWidth={1.5} aria-hidden="true" />
            {savedCount > 0 ? (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-semibold text-fg-on-accent">
                {savedCount}
              </span>
            ) : null}
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex h-10 items-center gap-2 rounded-sm px-2 text-fg-primary transition-colors hover:bg-bg-hover hover:text-accent"
            aria-label={f(dict.nav.bagCountAria, { count })}
          >
            <ShoppingBag size={18} strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.14em] md:inline">
              {dict.nav.bagShort}
            </span>
            {count > 0 ? (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-semibold text-fg-on-accent">
                {count}
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </header>
  );
}
