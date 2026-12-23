"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  Lock,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ProductCard } from "@/components/catalog/product-card";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/components/providers/i18n-provider";
import {
  careProtection,
  privilegeThreshold,
  siteConfig,
  whatsappLink,
} from "@/data/site";
import { translateAvailability } from "@/lib/i18n";
import { validateCouponWithServer } from "@/lib/orders";
import { computeDiscount, computeTotals, variantSummary } from "@/lib/pricing";
import { cn, isDynamicMediaSrc } from "@/lib/utils";
import { useMounted } from "@/hooks/use-mounted";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";
import { useWishlistStore } from "@/store/wishlist";
import type { Product } from "@/types";

export function CartView({
  recommendedProducts = [],
}: {
  recommendedProducts?: Product[];
}) {
  const { dict, f, formatRwf } = useI18n();
  const mounted = useMounted();
  const items = useCartStore((state) => state.items);
  const promoCode = useCartStore((state) => state.promoCode);
  const serverPromo = useCartStore((state) => state.serverPromo);
  const care = useCartStore((state) => state.careProtection);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const setPromoCode = useCartStore((state) => state.setPromoCode);
  const setCare = useCartStore((state) => state.setCareProtection);

  const addWishlist = useWishlistStore((state) => state.add);
  const pushToast = useUiStore((state) => state.pushToast);

  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [applyingCode, setApplyingCode] = useState(false);

  const totals = computeTotals({
    items,
    promoCode,
    serverPromo,
    careProtection: care,
  });
  const appliedPromo =
    serverPromo && serverPromo.code === promoCode
      ? serverPromo
      : computeDiscount(promoCode, totals.subtotal);
  const progress = Math.min(
    100,
    Math.round((totals.subtotal / privilegeThreshold) * 100),
  );
  const remaining = Math.max(0, privilegeThreshold - totals.subtotal);
  const recommended = recommendedProducts;

  if (!mounted) {
    return (
      <div className="container-shell py-12">
        <h1 className="sr-only">{dict.cart.title}</h1>
        <Skeleton className="h-8 w-56" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-shell py-12 sm:py-16">
        <EmptyState
          icon={<ShoppingBag size={22} strokeWidth={1.3} aria-hidden="true" />}
          title={dict.cart.emptyTitle}
          description={dict.cart.emptyDesc}
          action={dict.cart.drawerExplore}
          actionHref="/shop"
          secondary={
            <Link
              href="/wishlist"
              className="text-[11px] uppercase tracking-[0.14em] text-accent underline decoration-border-default underline-offset-4"
            >
              {dict.cart.viewWishlist}
            </Link>
          }
        />

        <div className="mt-12">
          <h2 className="font-display text-2xl text-fg-primary">
            {dict.cart.alsoAdmire}
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {recommended.map((product) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const applyCode = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!codeInput.trim()) return;
    setApplyingCode(true);
    setCodeError("");
    try {
      const verified = await validateCouponWithServer(
        codeInput.trim(),
        totals.subtotal,
      );
      setPromoCode(verified.code, {
        code: verified.code,
        label: verified.label,
        amount: verified.amount,
      });
      setCodeInput("");
      pushToast({
        title: f(dict.cart.codeAppliedToast, { code: verified.code }),
        description: verified.description || verified.label,
        variant: "success",
      });
    } catch (err) {
      setCodeError(
        err instanceof Error ? err.message : dict.cart.codeDefaultError,
      );
    } finally {
      setApplyingCode(false);
    }
  };

  const handleSaveForLater = (key: string) => {
    const item = items.find((entry) => entry.key === key);
    if (!item) return;
    addWishlist({
      productId: item.productId,
      slug: item.slug,
      name: item.name,
      image: item.image,
      price: item.unitPrice,
      category: item.category,
      availability: item.availability,
      addedAt: Date.now(),
    });
    removeItem(key);
    pushToast({
      title: dict.cart.movedToWishlistToast,
      description: item.name,
      variant: "success",
    });
  };

  return (
    <div className="container-shell pb-16 pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-[34px] leading-none text-fg-primary sm:text-[44px]">
              {dict.cart.title}
            </h1>
            <span className="border border-border-default bg-bg-raised px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] text-fg-secondary">
              {f(
                totals.itemCount === 1
                  ? dict.cart.curatedSingular
                  : dict.cart.curatedPlural,
                { count: totals.itemCount },
              )}
            </span>
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-fg-muted">
          <Lock
            size={11}
            strokeWidth={1.5}
            className="text-accent"
            aria-hidden="true"
          />
          {dict.cart.orderRequestBadge}
        </p>
      </div>

      <div className="mt-5 border border-border-default bg-bg-raised/60 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <p className="flex items-center gap-2 text-fg-secondary">
            <Sparkles
              size={12}
              strokeWidth={1.5}
              className="shrink-0 text-accent"
              aria-hidden="true"
            />
            {remaining > 0
              ? f(dict.cart.privilegeAddMore, { amount: formatRwf(remaining) })
              : dict.cart.privilegeUnlocked}
          </p>
          <span className="text-[11px] uppercase tracking-[0.1em] text-accent">
            {f(dict.cart.completePct, { progress })}
          </span>
        </div>
        <div className="mt-2.5 h-1 w-full bg-bg-active">
          <div
            className="h-full bg-accent transition-[width] duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_370px] xl:gap-8">
        <div className="space-y-4">
          <ul className="divide-y divide-border-default border border-border-default bg-bg-card">
            {items.map((item) => (
              <li
                key={item.key}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5"
              >
                <Link
                  href={`/shop/${item.slug}`}
                  className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-bg-raised sm:aspect-square sm:h-32 sm:w-32"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    unoptimized={isDynamicMediaSrc(item.image)}
                    sizes="(max-width: 640px) 100vw, 128px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/shop/${item.slug}`}
                        className="font-display text-[21px] leading-tight text-fg-primary transition-colors hover:text-accent"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-[11px] text-fg-muted">
                        {variantSummary(item.selections)}
                      </p>
                    </div>
                    <p className="text-[15px] tabular-nums text-fg-primary">
                      {formatRwf(item.unitPrice * item.quantity)}
                    </p>
                  </div>

                  <p className="mt-2 inline-flex w-fit items-center gap-1.5 bg-bg-raised px-2 py-1 text-[11px] uppercase tracking-[0.1em] text-fg-secondary">
                    <Package
                      size={10}
                      strokeWidth={1.4}
                      className="text-accent"
                      aria-hidden="true"
                    />
                    {translateAvailability(dict, item.availability)} ·{" "}
                    {item.leadTime}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                    <QuantityStepper
                      value={item.quantity}
                      onChange={(value) => {
                        if (value <= 0) removeItem(item.key);
                        else setQuantity(item.key, value);
                      }}
                      min={0}
                      size="sm"
                    />
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => handleSaveForLater(item.key)}
                        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-fg-muted transition-colors hover:text-accent"
                      >
                        <Heart size={11} strokeWidth={1.4} aria-hidden="true" />
                        {dict.cart.saveForLater}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-fg-muted transition-colors hover:text-accent"
                        aria-label={f(dict.cart.drawerRemoveAria, {
                          name: item.name,
                        })}
                      >
                        <Trash2 size={11} strokeWidth={1.4} aria-hidden="true" />
                        {dict.common.remove}
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="border border-border-default bg-bg-raised/45 p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-display text-xl text-fg-primary">
              <ShieldCheck
                size={16}
                strokeWidth={1.4}
                className="text-accent"
                aria-hidden="true"
              />
              {dict.cart.careSectionTitle}
            </h2>
            <div className="mt-4 space-y-2.5">
              <div className="flex items-start gap-3 border border-border-default bg-bg-card p-3.5">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center bg-accent text-fg-on-accent">
                  <Check size={10} strokeWidth={2.6} aria-hidden="true" />
                </span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[12px] text-fg-primary">
                      {dict.cart.whiteGloveTitle}
                    </p>
                    <span className="bg-bg-raised px-2 py-0.5 text-[11px] uppercase tracking-[0.1em] text-fg-secondary">
                      {dict.cart.includedFree}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-fg-muted">
                    {dict.cart.whiteGloveDesc}
                  </p>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 border border-border-default bg-bg-card p-3.5 transition-colors hover:border-border-strong">
                <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                  <input
                    type="checkbox"
                    checked={care}
                    onChange={(event) => setCare(event.target.checked)}
                    className="peer h-4 w-4 cursor-pointer appearance-none border border-border-input bg-bg-input checked:border-accent checked:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  />
                  <Check
                    size={10}
                    strokeWidth={2.8}
                    aria-hidden="true"
                    className="pointer-events-none absolute text-fg-on-accent opacity-0 peer-checked:opacity-100"
                  />
                </span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[12px] text-fg-primary">
                      {dict.cart.careTitle}
                    </p>
                    <span className="text-[11px] tabular-nums text-fg-primary">
                      +{formatRwf(careProtection.price)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-fg-muted">
                    {dict.cart.careDesc}
                  </p>
                </div>
              </label>
            </div>
          </div>

          <div className="border border-border-default bg-bg-card p-4 sm:p-5">
            <h2 className="font-display text-xl text-fg-primary">
              {dict.cart.codeSectionTitle}
            </h2>
            <form
              onSubmit={applyCode}
              className="mt-3 flex flex-col gap-2 sm:flex-row"
            >
              <div className="relative flex-1">
                <Tag
                  size={13}
                  strokeWidth={1.4}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted"
                  aria-hidden="true"
                />
                <input
                  value={codeInput}
                  onChange={(event) => {
                    setCodeInput(event.target.value);
                    setCodeError("");
                  }}
                  placeholder={dict.cart.codePlaceholder}
                  aria-label={dict.cart.codeAria}
                  className="h-11 w-full border border-border-input bg-bg-input pl-9 pr-3 text-[12px] uppercase tracking-[0.06em] text-fg-primary placeholder:normal-case placeholder:tracking-normal placeholder:text-fg-muted/70 focus:border-border-focus focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={applyingCode}
                className={buttonStyles({ size: "md", className: "shrink-0" })}
              >
                {applyingCode ? dict.cart.checkingCode : dict.cart.applyCode}
              </button>
            </form>
            {codeError ? (
              <p
                className="mt-2 text-[11px] font-medium text-status-error-fg"
                role="alert"
              >
                {codeError}
              </p>
            ) : null}
            {appliedPromo ? (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 bg-peach px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] text-peach-ink">
                  <Check size={11} strokeWidth={2} aria-hidden="true" />
                  {appliedPromo.code} · −{formatRwf(appliedPromo.amount)}
                  <button
                    type="button"
                    onClick={() => {
                      setPromoCode(null);
                      pushToast({
                        title: dict.cart.codeRemovedToast,
                        variant: "info",
                      });
                    }}
                    className="ml-1 text-peach-ink/75 hover:text-peach-ink"
                    aria-label={dict.cart.removeCodeAria}
                  >
                    ×
                  </button>
                </span>
                <span className="text-[11px] text-fg-muted">
                  {appliedPromo.label}
                </span>
              </div>
            ) : (
              <p className="mt-2 text-[11px] text-fg-muted">
                {dict.cart.codeHint}
              </p>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              {
                title: dict.cart.trialTitle,
                copy: dict.cart.trialCopy,
              },
              {
                title: dict.cart.guaranteeTitle,
                copy: dict.cart.guaranteeCopy,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 border border-border-default bg-bg-card p-4"
              >
                <ShieldCheck
                  size={16}
                  strokeWidth={1.3}
                  className="mt-0.5 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[11px] font-medium text-fg-primary">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-fg-muted">
                    {item.copy}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside>
          <div className="border border-border-default bg-bg-card lg:sticky lg:top-[100px]">
            <div className="flex items-center justify-between border-b border-border-default px-5 py-4">
              <h2 className="font-display text-[22px] text-fg-primary">
                {dict.cart.summaryTitle}
              </h2>
              <span className="text-[11px] uppercase tracking-[0.1em] text-fg-muted">
                {f(
                  totals.itemCount === 1
                    ? dict.cart.selectedSingular
                    : dict.cart.selectedPlural,
                  { count: totals.itemCount },
                )}
              </span>
            </div>

            <div className="space-y-3 px-5 py-4 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">{dict.common.subtotal}</span>
                <span className="tabular-nums text-fg-primary">
                  {formatRwf(totals.subtotal)}
                </span>
              </div>
              {totals.discount > 0 ? (
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-fg-muted">
                    {dict.cart.promoPrivilege}
                    <span className="bg-peach px-1.5 py-0.5 text-[11px] uppercase tracking-[0.08em] text-peach-ink">
                      {promoCode}
                    </span>
                  </span>
                  <span className="tabular-nums text-accent">
                    −{formatRwf(totals.discount)}
                  </span>
                </div>
              ) : null}
              {totals.careProtection > 0 ? (
                <div className="flex items-center justify-between">
                  <span className="text-fg-muted">
                    {dict.cart.careProtectionLabel}
                  </span>
                  <span className="tabular-nums text-fg-primary">
                    {formatRwf(totals.careProtection)}
                  </span>
                </div>
              ) : null}
              <div className="flex items-start justify-between">
                <span className="text-fg-muted">
                  {dict.cart.kigaliLogistics}
                  <span className="mt-0.5 block text-[11px] text-fg-muted/80">
                    {dict.cart.roomAssembly}
                  </span>
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-status-success-fg">
                  {dict.common.free}
                </span>
              </div>
              <div className="flex items-start justify-between">
                <span className="text-fg-muted">
                  {dict.cart.deliveryEstimate}
                  <span className="mt-0.5 block text-[11px] text-fg-muted/80">
                    {dict.cart.confirmedAfterReview}
                  </span>
                </span>
                <span className="text-[11px] uppercase tracking-[0.08em] text-fg-secondary">
                  {dict.cart.tenToFourteenDays}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-border-default pb-3">
                <span className="text-fg-muted">
                  {dict.cart.vatIncludedLabel}
                </span>
                <span className="tabular-nums text-fg-muted">
                  {formatRwf(totals.vatIncluded)}
                </span>
              </div>
            </div>

            <div className="bg-bg-raised/60 px-5 py-5">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                    {dict.cart.totalInvestment}
                  </p>
                  <p className="mt-1 font-display text-[30px] leading-none tabular-nums text-fg-primary">
                    {formatRwf(totals.total)}
                  </p>
                </div>
                <p className="max-w-[42%] text-right text-[11px] leading-relaxed text-fg-muted">
                  {dict.cart.dutiesNote}
                </p>
              </div>

              <Link
                href="/checkout"
                className={buttonStyles({ className: "mt-4 w-full" })}
              >
                {dict.cart.proceedToOrder}
                <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                href="/shop"
                className={buttonStyles({
                  variant: "light",
                  className: "mt-2 w-full",
                })}
              >
                <ArrowLeft size={11} strokeWidth={1.5} aria-hidden="true" />
                {dict.cart.continueCatalog}
              </Link>
            </div>

            <div className="border-t border-border-default px-5 py-4">
              <p className="text-[11px] uppercase tracking-[0.16em] text-fg-muted">
                {dict.cart.howOrderingWorks}
              </p>
              <ul className="mt-2.5 space-y-2 text-[11px] leading-relaxed text-fg-muted">
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 bg-accent" />
                  {dict.cart.howStep1}
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 bg-accent" />
                  {dict.cart.howStep2}
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 bg-accent" />
                  {dict.cart.howStep3}
                </li>
              </ul>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "mt-4 flex items-center gap-2.5 border border-border-default bg-bg-raised/60 px-3 py-2.5",
                  "text-[11px] leading-relaxed text-fg-secondary transition-colors hover:border-border-strong hover:bg-bg-hover",
                )}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-bg-card text-accent">
                  <Sparkles size={11} strokeWidth={1.5} aria-hidden="true" />
                </span>
                {f(dict.cart.whatsappConsult, {
                  phone: siteConfig.contact.phone,
                })}
              </a>
            </div>
          </div>
        </aside>
      </div>

      <section className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{dict.cart.complementsEyebrow}</p>
            <h2 className="mt-2 font-display text-[28px] text-fg-primary sm:text-[34px]">
              {dict.cart.alsoAdmire}
            </h2>
          </div>
          <Link
            href="/shop"
            className="link-underline hidden text-[11px] sm:inline-flex"
          >
            {dict.cart.viewAccents}
            <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {recommended.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
