"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { StarRating } from "@/components/ui/star-rating";
import { WishlistButton } from "@/components/ui/wishlist-button";
import { useI18n } from "@/components/providers/i18n-provider";
import { buildCartItem, toWishlistItem } from "@/lib/cart";
import { translateAvailability } from "@/lib/i18n";
import {
  defaultSelections,
  resolveSelections,
  unitPriceFor,
  variantSummary,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";
import type { Product, VariantGroup } from "@/types";

function VariantOptionButton({
  selected,
  onSelect,
  option,
  includedLabel,
  formatRwf,
}: {
  selected: boolean;
  onSelect: () => void;
  option: VariantGroup["options"][number];
  includedLabel: string;
  formatRwf: (val: number) => string;
}) {
  const showSwatch = Boolean(option.swatch);
  const deltaLabel =
    option.priceDelta === 0
      ? null
      : `${option.priceDelta > 0 ? "+" : "−"}${formatRwf(
          Math.abs(option.priceDelta),
        )}`;

  if (showSwatch) {
    return (
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={cn(
          "flex flex-col items-center gap-2 border bg-bg-card px-1.5 py-2.5 text-center transition-colors",
          selected
            ? "border-accent bg-bg-selected ring-1 ring-inset ring-accent/35"
            : "border-border-default hover:border-border-strong hover:bg-bg-hover",
        )}
        title={`${option.label}${deltaLabel ? ` · ${deltaLabel}` : ""}`}
      >
        <span
          className="h-8 w-8 rounded-full border border-border-strong"
          style={{ backgroundColor: option.swatch }}
          aria-hidden="true"
        />
        <span className="text-[11px] leading-tight text-fg-secondary">
          {option.label}
        </span>
        {deltaLabel ? (
          <span className="text-[11px] tabular-nums text-fg-muted">
            {deltaLabel}
          </span>
        ) : null}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "flex flex-col border bg-bg-card px-2.5 py-2.5 text-left transition-colors",
        selected
          ? "border-accent bg-bg-selected ring-1 ring-inset ring-accent/35"
          : "border-border-default hover:border-border-strong hover:bg-bg-hover",
      )}
    >
      <span className="text-[11px] font-medium text-fg-primary">
        {option.label}
      </span>
      {option.helper ? (
        <span className="mt-0.5 text-[11px] leading-tight text-fg-muted">
          {option.helper}
        </span>
      ) : null}
      <span className="mt-1 text-[11px] tabular-nums text-accent">
        {deltaLabel ?? includedLabel}
      </span>
    </button>
  );
}

export function PurchasePanel({ product }: { product: Product }) {
  const { dict, f, formatRwf } = useI18n();
  const [selectionIds, setSelectionIds] = useState<Record<string, string>>(() =>
    defaultSelections(product),
  );
  const [quantity, setQuantity] = useState(1);

  const addItem = useCartStore((state) => state.addItem);
  const setCartOpen = useUiStore((state) => state.setCartOpen);
  const pushToast = useUiStore((state) => state.pushToast);

  const selections = useMemo(
    () => resolveSelections(product, selectionIds),
    [product, selectionIds],
  );
  const unitPrice = useMemo(
    () => unitPriceFor(product, selections),
    [product, selections],
  );

  const effectiveCompareAt = product.compareAtPrice
    ? product.compareAtPrice + (unitPrice - product.price)
    : undefined;
  const discountPercent =
    effectiveCompareAt && effectiveCompareAt > unitPrice
      ? Math.round(
          ((effectiveCompareAt - unitPrice) / effectiveCompareAt) * 100,
        )
      : 0;

  const isOutOfStock = product.availability === "out-of-stock";

  const handleAdd = () => {
    if (isOutOfStock) return;
    addItem(buildCartItem(product, selectionIds, quantity));
    pushToast({
      title: dict.catalog.cardAddedToast,
      description: `${product.name} · ${variantSummary(selections)}`,
      variant: "success",
    });
    setCartOpen(true);
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-fg-muted">
            {product.collection ?? product.materials.join(" · ")}
          </p>
          <h1 className="mt-2 font-display text-[30px] leading-[1.05] text-fg-primary sm:text-[38px] lg:text-[42px]">
            {product.name}
          </h1>
        </div>
        {product.rating && product.reviewCount ? (
          <StarRating
            rating={product.rating}
            count={product.reviewCount}
            className="mt-1"
          />
        ) : null}
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-fg-secondary">
        {product.description}
      </p>

      <div className="mt-5 border-y border-border-default py-5">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
          <span className="font-display text-[32px] leading-none tabular-nums text-fg-primary sm:text-[36px]">
            {formatRwf(unitPrice)}
          </span>
          {effectiveCompareAt ? (
            <span className="text-[13px] tabular-nums text-fg-muted line-through">
              {formatRwf(effectiveCompareAt)}
            </span>
          ) : null}
          {discountPercent > 0 ? (
            <span className="bg-peach px-2 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-peach-ink">
              {f(dict.product.savePercent, { percent: discountPercent })}
            </span>
          ) : null}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-fg-muted">
          {dict.product.pricingNote}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] uppercase tracking-[0.1em]">
        <span className="flex items-center gap-1.5 text-fg-secondary">
          <span
            aria-hidden="true"
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              product.availability === "in-stock"
                ? "bg-status-success-fg"
                : product.availability === "out-of-stock"
                  ? "bg-status-error-fg"
                  : "bg-accent",
            )}
          />
          {translateAvailability(dict, product.availability)}
        </span>
        <span className="text-fg-muted">·</span>
        <span className="text-fg-muted">{product.leadTime}</span>
      </div>

      <div className="mt-6 space-y-6">
        {product.variants.map((group) => (
          <div key={group.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-fg-secondary">
                {group.label}:
                <span className="ml-1.5 normal-case tracking-normal text-fg-primary">
                  {group.options.find(
                    (option) => option.id === selectionIds[group.id],
                  )?.label ?? group.options[0].label}
                </span>
              </p>
              {group.helper ? (
                <span className="text-[11px] text-fg-muted">{group.helper}</span>
              ) : null}
            </div>
            <div
              className={cn(
                "mt-2.5 grid gap-1.5",
                group.options.some((option) => option.swatch)
                  ? "grid-cols-2 sm:grid-cols-4"
                  : "grid-cols-1 sm:grid-cols-3",
              )}
              role="group"
              aria-label={group.label}
            >
              {group.options.map((option) => (
                <VariantOptionButton
                  key={option.id}
                  option={option}
                  selected={selectionIds[group.id] === option.id}
                  includedLabel={dict.common.included}
                  formatRwf={formatRwf}
                  onSelect={() =>
                    setSelectionIds((current) => ({
                      ...current,
                      [group.id]: option.id,
                    }))
                  }
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-2.5">
        <div className="flex items-stretch gap-2">
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            className="shrink-0"
          />
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAdd}
            className={cn(
              buttonStyles({ size: "lg", className: "flex-1" }),
              "min-w-0 disabled:cursor-not-allowed disabled:opacity-55",
            )}
          >
            <ShoppingBag size={15} strokeWidth={1.5} aria-hidden="true" />
            <span className="truncate">
              {isOutOfStock
                ? dict.product.currentlyOutOfStock
                : dict.product.addToBag}
              {!isOutOfStock ? (
                <span className="hidden tabular-nums sm:inline">
                  {" "}
                  · {formatRwf(unitPrice * quantity)}
                </span>
              ) : null}
            </span>
          </button>
        </div>
        <div className="flex items-center justify-between gap-3">
          <WishlistButton
            item={toWishlistItem(product)}
            variant="inline"
            label={dict.catalog.wishlistSaveBtn}
          />
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-fg-muted transition-colors hover:text-accent"
          >
            {dict.product.askConcierge}
            <ArrowRight size={11} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <div className="border border-border-default bg-bg-card p-3.5">
          <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-fg-primary">
            <Truck
              size={12}
              strokeWidth={1.4}
              className="text-accent"
              aria-hidden="true"
            />
            {dict.product.whiteGloveTitle}
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-fg-muted">
            {dict.product.whiteGloveDesc}
          </p>
        </div>
        <div className="border border-border-default bg-bg-card p-3.5">
          <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-fg-primary">
            <ShieldCheck
              size={12}
              strokeWidth={1.4}
              className="text-accent"
              aria-hidden="true"
            />
            {dict.product.warrantyTitle}
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-fg-muted">
            {dict.product.warrantyDesc}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3 border border-border-default bg-bg-raised/65 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Ruler
            size={15}
            strokeWidth={1.4}
            className="mt-0.5 shrink-0 text-accent"
            aria-hidden="true"
          />
          <div>
            <p className="text-[11px] font-medium text-fg-primary">
              {dict.product.customDimTitle}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-fg-muted">
              {dict.product.customDimDesc}
            </p>
          </div>
        </div>
        <Link
          href="/custom-atelier"
          className={buttonStyles({
            variant: "outline",
            size: "sm",
            className: "shrink-0",
          })}
        >
          {dict.product.requestCustomSize}
        </Link>
      </div>

      <ul className="mt-5 grid grid-cols-3 gap-2 border-t border-border-default pt-4 text-center">
        {[
          {
            label: dict.product.pillHubLabel,
            value: dict.product.pillHubValue,
          },
          {
            label: dict.product.pillOrderLabel,
            value: dict.product.pillOrderValue,
          },
          {
            label: dict.product.pillTrialLabel,
            value: dict.product.pillTrialValue,
          },
        ].map((item) => (
          <li key={item.label}>
            <p className="flex items-center justify-center gap-1 text-[11px] uppercase tracking-[0.08em] text-fg-secondary">
              <Check
                size={9}
                strokeWidth={1.8}
                className="text-accent"
                aria-hidden="true"
              />
              {item.label}
            </p>
            <p className="mt-0.5 text-[11px] uppercase tracking-[0.08em] text-fg-muted">
              {item.value}
            </p>
          </li>
        ))}
      </ul>

      <div className="fixed inset-x-0 bottom-[57px] z-30 border-t border-border-default bg-bg-header/95 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] uppercase tracking-[0.1em] text-fg-muted">
              {variantSummary(selections)}
            </p>
            <p className="font-display text-[19px] leading-tight tabular-nums text-fg-primary">
              {formatRwf(unitPrice * quantity)}
            </p>
          </div>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAdd}
            className={buttonStyles({ size: "md", className: "shrink-0" })}
          >
            <ShoppingBag size={13} strokeWidth={1.5} aria-hidden="true" />
            {isOutOfStock
              ? dict.product.outOfStockShort
              : dict.product.addToBag}
          </button>
        </div>
      </div>
    </div>
  );
}
