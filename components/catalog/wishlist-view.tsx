"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Price } from "@/components/ui/price";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/components/providers/i18n-provider";
import { buildCartItem } from "@/lib/cart";
import { translateAvailability } from "@/lib/i18n";
import { isDynamicMediaSrc } from "@/lib/utils";
import { useMounted } from "@/hooks/use-mounted";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";
import { useWishlistStore } from "@/store/wishlist";
import type { Product } from "@/types";

export function WishlistView({ products }: { products: Product[] }) {
  const { dict, f } = useI18n();
  const mounted = useMounted();
  const items = useWishlistStore((state) => state.items);
  const remove = useWishlistStore((state) => state.remove);
  const addItem = useCartStore((state) => state.addItem);
  const setCartOpen = useUiStore((state) => state.setCartOpen);
  const pushToast = useUiStore((state) => state.pushToast);

  const productBySlug = useMemo(
    () => new Map(products.map((p) => [p.slug, p])),
    [products],
  );

  if (!mounted) {
    return (
      <div className="container-shell py-10">
        <h1 className="sr-only">{dict.catalog.wishlistSrTitle}</h1>
        <Skeleton className="h-8 w-48" />
        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="aspect-[3/4] w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-shell py-12 sm:py-16">
        <EmptyState
          icon={<Heart size={20} strokeWidth={1.3} aria-hidden="true" />}
          title={dict.catalog.wishlistEmptyTitle}
          description={dict.catalog.wishlistEmptyDesc}
          action={dict.catalog.wishlistEmptyAction}
          actionHref="/shop"
          secondary={
            <Link
              href="/custom-atelier"
              className="text-[11px] uppercase tracking-[0.14em] text-accent underline decoration-border-default underline-offset-4"
            >
              {dict.catalog.wishlistEmptySecondary}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-shell pb-16 pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{dict.catalog.wishlistEyebrow}</p>
          <h1 className="mt-2 font-display text-[34px] leading-none text-fg-primary sm:text-[44px]">
            {dict.catalog.wishlistTitle}
          </h1>
        </div>
        <p className="text-[11px] uppercase tracking-[0.12em] text-fg-muted">
          {f(
            items.length === 1
              ? dict.catalog.wishlistSavedSingular
              : dict.catalog.wishlistSavedPlural,
            { count: items.length },
          )}
        </p>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map((item) => {
          const product = productBySlug.get(item.slug);
          const displayPrice = product?.price ?? item.price;
          const displayAvailability = product?.availability ?? item.availability;
          const isOutOfStock = displayAvailability === "out-of-stock";

          return (
            <article
              key={item.productId}
              className="flex flex-col border border-border-default bg-bg-card"
            >
              <div className="relative overflow-hidden bg-bg-raised">
                <Link href={`/shop/${item.slug}`} className="block aspect-[4/5]">
                  <Image
                    src={product?.images[0]?.src ?? item.image}
                    alt={item.name}
                    fill
                    unoptimized={isDynamicMediaSrc(
                      product?.images[0]?.src ?? item.image,
                    )}
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    remove(item.productId);
                    pushToast({
                      title: dict.catalog.wishlistRemovedToast,
                      description: item.name,
                      variant: "info",
                    });
                  }}
                  className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-border-default bg-bg-card/90 text-fg-primary transition-colors hover:border-accent hover:bg-bg-hover hover:text-accent"
                  aria-label={f(dict.catalog.wishlistRemoveAria, {
                    name: item.name,
                  })}
                >
                  <Trash2 size={13} strokeWidth={1.4} aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <p className="text-[11px] uppercase tracking-[0.16em] text-fg-muted">
                  {translateAvailability(dict, displayAvailability)}
                </p>
                <h2 className="mt-1.5 font-display text-[17px] leading-snug text-fg-primary">
                  <Link
                    href={`/shop/${item.slug}`}
                    className="hover:text-accent"
                  >
                    {item.name}
                  </Link>
                </h2>
                <Price value={displayPrice} size="sm" className="mt-2" />
                <div className="mt-auto pt-4">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => {
                      if (!product) {
                        pushToast({
                          title: dict.catalog.wishlistUnavailableToast,
                          variant: "error",
                        });
                        return;
                      }
                      addItem(buildCartItem(product));
                      pushToast({
                        title: dict.catalog.cardAddedToast,
                        description: item.name,
                        variant: "success",
                      });
                      setCartOpen(true);
                    }}
                    className={buttonStyles({
                      size: "sm",
                      className: "w-full disabled:opacity-50",
                    })}
                  >
                    <ShoppingBag size={11} strokeWidth={1.5} aria-hidden="true" />
                    {isOutOfStock
                      ? dict.catalog.availOutOfStock
                      : dict.catalog.wishlistAddToBag}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item.productId)}
                    className="mt-2 w-full py-1 text-[11px] uppercase tracking-[0.12em] text-fg-muted transition-colors hover:text-accent"
                  >
                    {dict.common.remove}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link href="/shop" className={buttonStyles({ variant: "light" })}>
          {dict.catalog.wishlistContinue}
        </Link>
        <Link href="/cart" className={buttonStyles({ variant: "ghost" })}>
          {dict.catalog.wishlistViewBag}
        </Link>
      </div>
    </div>
  );
}
