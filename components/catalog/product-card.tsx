"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/ui/price";
import { StarRating } from "@/components/ui/star-rating";
import { WishlistButton } from "@/components/ui/wishlist-button";
import { useI18n } from "@/components/providers/i18n-provider";
import { buildCartItem, toWishlistItem } from "@/lib/cart";
import { translateAvailability } from "@/lib/i18n";
import { cn, isDynamicMediaSrc } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";
import type { Product } from "@/types";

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
  const badgeLabel = isOutOfStock
    ? dict.catalog.availOutOfStock
    : product.badge;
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
        "group relative flex flex-col border border-border-default bg-bg-card transition-colors duration-300 hover:border-border-strong",
        className,
      )}
    >
      <div className="relative overflow-hidden bg-bg-raised">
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
              "object-cover transition-all duration-700 group-hover:scale-[1.03]",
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
              className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              aria-hidden="true"
            />
          ) : null}
        </Link>

        {badgeLabel ? (
          <div className="absolute left-3 top-3">
            <Badge
              tone={isOutOfStock ? "error" : "outline"}
              className="backdrop-blur-sm"
            >
              {badgeLabel}
            </Badge>
          </div>
        ) : null}

        <WishlistButton
          item={toWishlistItem(product)}
          className="absolute right-3 top-3"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-espresso/65 via-espresso/15 to-transparent px-3 pb-3 pt-10 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
          <div className="pointer-events-auto flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1.5 border border-border-default bg-bg-card px-3 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-fg-primary transition-colors hover:border-accent hover:bg-accent hover:text-fg-on-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus size={11} strokeWidth={1.8} aria-hidden="true" />
              {isOutOfStock
                ? dict.catalog.cardUnavailable
                : dict.catalog.cardQuickAdd}
            </button>
            <Link
              href={`/shop/${product.slug}`}
              className="flex h-8 w-8 items-center justify-center border border-border-default bg-bg-card text-fg-primary transition-colors hover:border-accent hover:bg-accent hover:text-fg-on-accent"
              aria-label={f(dict.catalog.cardViewDetailsAria, {
                name: product.name,
              })}
            >
              <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col px-3.5 pb-4 pt-4 sm:px-4",
          compact && "pt-3",
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[11px] uppercase tracking-[0.18em] text-fg-muted">
            {product.collection ?? product.materials[0]}
          </p>
          {product.rating ? (
            <StarRating
              rating={product.rating}
              count={product.reviewCount}
              size={10}
              className="hidden sm:inline-flex"
            />
          ) : null}
        </div>

        <h3 className="mt-2 font-display text-[17px] leading-snug text-fg-primary sm:text-[19px]">
          <Link
            href={`/shop/${product.slug}`}
            className="transition-colors hover:text-accent"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-fg-muted sm:text-[12px]">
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

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {dict.catalog.cardFrom}
            </p>
            <Price value={product.price} size="sm" className="mt-0.5" />
          </div>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className="inline-flex shrink-0 items-center gap-1 border border-border-default bg-bg-input px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-fg-primary transition-colors hover:border-accent hover:bg-accent hover:text-fg-on-accent disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={f(dict.catalog.cardAddBagAria, { name: product.name })}
          >
            <Plus size={10} strokeWidth={1.8} aria-hidden="true" />
            {isOutOfStock ? dict.catalog.cardSoldOut : dict.catalog.cardAdd}
          </button>
        </div>
      </div>
    </article>
  );
}
