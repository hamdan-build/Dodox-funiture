"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, Search, ShoppingBag, Truck } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { useMounted } from "@/hooks/use-mounted";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";
import { cn } from "@/lib/utils";

export function MobileTabBar() {
  const pathname = usePathname();
  const { dict } = useI18n();
  const mounted = useMounted();
  const count = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );
  const setCartOpen = useUiStore((state) => state.setCartOpen);
  const setSearchOpen = useUiStore((state) => state.setSearchOpen);
  const visibleCount = mounted ? count : 0;

  return (
    <nav
      aria-label={dict.nav.mobileQuickAria}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-default bg-bg-header/95 backdrop-blur-md lg:hidden"
    >
      <div className="grid grid-cols-5">
        <Link
          href="/"
          className={cn(
            "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] uppercase tracking-[0.12em]",
            pathname === "/" ? "text-accent" : "text-fg-secondary",
          )}
        >
          <Home size={16} strokeWidth={1.5} aria-hidden="true" />
          {dict.nav.home}
        </Link>
        <Link
          href="/shop"
          className={cn(
            "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] uppercase tracking-[0.12em]",
            pathname.startsWith("/shop") ? "text-accent" : "text-fg-secondary",
          )}
        >
          <Compass size={16} strokeWidth={1.5} aria-hidden="true" />
          {dict.nav.shopShort}
        </Link>
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] uppercase tracking-[0.12em] text-fg-secondary"
        >
          <Search size={16} strokeWidth={1.5} aria-hidden="true" />
          {dict.nav.search}
        </button>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] uppercase tracking-[0.12em] text-fg-secondary"
        >
          <ShoppingBag size={16} strokeWidth={1.5} aria-hidden="true" />
          {visibleCount > 0 ? (
            <span className="absolute right-4 top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-fg-on-accent">
              {visibleCount}
            </span>
          ) : null}
          {dict.nav.bagShort}
        </button>
        <Link
          href="/track-order"
          className={cn(
            "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] uppercase tracking-[0.12em]",
            pathname.startsWith("/track-order")
              ? "text-accent"
              : "text-fg-secondary",
          )}
        >
          <Truck size={16} strokeWidth={1.5} aria-hidden="true" />
          {dict.nav.trackShort}
        </Link>
      </div>
    </nav>
  );
}
