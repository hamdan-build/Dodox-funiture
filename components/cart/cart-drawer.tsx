"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { buttonStyles } from "@/components/ui/button";
import { useI18n } from "@/components/providers/i18n-provider";
import { isDynamicMediaSrc } from "@/lib/utils";
import { computeTotals, variantSummary } from "@/lib/pricing";
import { useMounted } from "@/hooks/use-mounted";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";

export function CartDrawer() {
  const { dict, f, formatRwf } = useI18n();
  const open = useUiStore((state) => state.cartOpen);
  const setOpen = useUiStore((state) => state.setCartOpen);

  const mounted = useMounted();
  const items = useCartStore((state) => state.items);
  const promoCode = useCartStore((state) => state.promoCode);
  const serverPromo = useCartStore((state) => state.serverPromo);
  const care = useCartStore((state) => state.careProtection);
  const removeItem = useCartStore((state) => state.removeItem);

  const totals = computeTotals({
    items,
    promoCode,
    serverPromo,
    careProtection: care,
  });
  const visibleItems = mounted ? items : [];

  return (
    <Drawer
      open={open}
      onClose={() => setOpen(false)}
      title={dict.cart.drawerTitle}
      widthClass="max-w-[420px]"
      footer={
        visibleItems.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-fg-muted">{dict.common.subtotal}</span>
              <span className="tabular-nums text-fg-primary">
                {formatRwf(totals.subtotal)}
              </span>
            </div>
            {totals.discount > 0 ? (
              <div className="flex items-center justify-between text-[13px] text-accent">
                <span>
                  {f(dict.cart.drawerPrivilege, { code: promoCode ?? "" })}
                </span>
                <span className="tabular-nums">
                  −{formatRwf(totals.discount)}
                </span>
              </div>
            ) : null}
            <div className="flex items-center justify-between border-t border-border-default pt-3">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.common.total}
              </span>
              <span className="font-display text-2xl tabular-nums text-fg-primary">
                {formatRwf(totals.total)}
              </span>
            </div>
            <p className="text-[11px] text-fg-muted">
              {dict.cart.drawerVatNote}
            </p>
            <Link
              href="/cart"
              onClick={() => setOpen(false)}
              className={buttonStyles({ className: "w-full" })}
            >
              {dict.cart.drawerViewBag}
            </Link>
            <Link
              href="/checkout"
              onClick={() => setOpen(false)}
              className={buttonStyles({ variant: "outline", className: "w-full" })}
            >
              {dict.cart.drawerProceed}
            </Link>
          </div>
        ) : null
      }
    >
      {visibleItems.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-8 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-border-default text-accent">
            <ShoppingBag size={20} strokeWidth={1.3} aria-hidden="true" />
          </span>
          <p className="mt-6 font-display text-2xl text-fg-primary">
            {dict.cart.drawerEmptyTitle}
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-fg-muted">
            {dict.cart.drawerEmptyDesc}
          </p>
          <Link
            href="/shop"
            onClick={() => setOpen(false)}
            className={buttonStyles({ className: "mt-6" })}
          >
            {dict.cart.drawerExplore}
          </Link>
        </div>
      ) : (
        <div className="px-5 py-5">
          <p className="eyebrow mb-4">
            {f(
              totals.itemCount === 1
                ? dict.cart.drawerReservedSingular
                : dict.cart.drawerReservedPlural,
              { count: totals.itemCount },
            )}
          </p>
          <ul className="divide-y divide-border-default">
            {visibleItems.map((item) => (
              <li key={item.key} className="flex gap-4 py-4">
                <Link
                  href={`/shop/${item.slug}`}
                  onClick={() => setOpen(false)}
                  className="relative h-24 w-20 shrink-0 overflow-hidden bg-bg-raised"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    unoptimized={isDynamicMediaSrc(item.image)}
                    sizes="80px"
                    className="object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/shop/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="font-display text-[16px] leading-snug text-fg-primary hover:text-accent"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="text-[11px] uppercase tracking-[0.12em] text-fg-muted transition-colors hover:text-accent"
                      aria-label={f(dict.cart.drawerRemoveAria, {
                        name: item.name,
                      })}
                    >
                      {dict.common.remove}
                    </button>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-fg-muted">
                    {variantSummary(item.selections) || item.name}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <QuantityStepper
                      value={item.quantity}
                      onChange={(value) => {
                        if (value <= 0) removeItem(item.key);
                        else
                          useCartStore.getState().setQuantity(item.key, value);
                      }}
                      size="sm"
                      min={0}
                    />
                    <span className="text-[12px] tabular-nums text-fg-primary">
                      {formatRwf(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] uppercase tracking-[0.1em] text-fg-muted">
                    {item.leadTime}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Drawer>
  );
}
