"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/ui/price";
import { WishlistButton } from "@/components/ui/wishlist-button";
import { useI18n } from "@/components/providers/i18n-provider";
import { buildCartItem, toWishlistItem } from "@/lib/cart";
import { translateAvailability } from "@/lib/i18n";
import { cn, isDynamicMediaSrc } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";
import type { Product } from "@/types";

/**
 * Catalogue-entry card: bordered reference cell with an inset image zone,
 * quiet type hierarchy, price + availability, and the existing quick-add /
 * wishlist / secondary-image behaviour intact.
 */
export function ProductCard({
  product,
  className,
  priority = false,
  compact = false,
}: {
  product: Product;
  className?: string;
  priority?: boolean;
  compact?: boolean;
}) {
  const { dict, f } = useI18n();
  const addItem = useCartStore((state) => state.addItem);
  const pushToast = useUiStore((state) => state.pushToast);
  const setCartOpen = useUiStore((state) => state.setCartOpen);

  const isOutOfStock = product.availability === "out-of-stock";
  const secondary = product.images[1]?.src;

  const handleQuickAdd = () => {
    if (isOutOfStock) return;
    addItem(buildCartItem(product));
    pushToast({
      title: dict.catalog.cardAddedToast,
      description: `${product.name} — ${translateAvailability(
        dict,
        product.availability,
      )}`,
      variant: "success",
    });
    setCartOpen(true);
  };

  return (
    <article
      className={cn(
        "group relative flex flex-col border border-border-default bg-bg-card p-2.5 transition-colors duration-200 ease-out hover:border-fg-primary/40 sm:p-3",
        className,
      )}
    >
      <div className="relative overflow-hidden bg-bg-subtle">
        <Link
          href={`/shop/${product.slug}`}
          className="relative block aspect-[4/5] w-full"
          aria-label={f(dict.catalog.cardViewAria, { name: product.name })}
        >
          <Image
            src={product.images[0].src}
            alt={product.images[0].alt}
            fill
            priority={priority}
            unoptimized={isDynamicMediaSrc(product.images[0].src)}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={cn(
              "object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]",
              secondary && "group-hover:opacity-0",
            )}
          />
          {secondary ? (
            <Image
              src={secondary}
              alt=""
              fill
              unoptimized={isDynamicMediaSrc(secondary)}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
              aria-hidden="true"
            />
          ) : null}
        </Link>

        {isOutOfStock ? (
          <div className="absolute left-2.5 top-2.5">
            <Badge tone="error">{dict.catalog.availOutOfStock}</Badge>
          </div>
        ) : null}

        <WishlistButton
          item={toWishlistItem(product)}
          className="absolute right-2.5 top-2.5"
        />
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col px-1 pb-1 pt-3.5",
          compact && "pt-3",
        )}
      >
        <p className="truncate text-[11px] uppercase tracking-[0.1em] text-fg-muted">
          {product.collection ?? product.materials[0]}
        </p>

        <h3 className="mt-1.5 text-[14px] font-medium leading-snug text-fg-primary sm:text-[15px]">
          <Link
            href={`/shop/${product.slug}`}
            className="transition-colors hover:text-accent"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-fg-muted">
          {product.subtitle}
        </p>

        {product.colors.length > 1 ? (
          <div className="mt-2.5 flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((color) => (
              <span
                key={color.name}
                className="h-2.5 w-2.5 rounded-full border border-border-strong"
                style={{ backgroundColor: color.hex }}
                title={color.name}
                aria-label={color.name}
              />
            ))}
          </div>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="min-w-0">
            <p className="text-[11px] text-fg-muted">{dict.catalog.cardFrom}</p>
            <Price value={product.price} size="sm" className="mt-0.5" />
            <p className="mt-1 text-[11px] text-fg-muted">
              {translateAvailability(dict, product.availability)}
            </p>
          </div>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className="inline-flex shrink-0 items-center gap-1 border border-border-default px-2.5 py-1.5 text-[12px] font-medium text-fg-primary transition-colors duration-150 ease-out hover:border-fg-primary hover:bg-bg-hover disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={f(dict.catalog.cardAddBagAria, { name: product.name })}
          >
            <Plus size={12} strokeWidth={1.8} aria-hidden="true" />
            {isOutOfStock ? dict.catalog.cardSoldOut : dict.catalog.cardAdd}
          </button>
        </div>
      </div>
    </article>
  );
}
