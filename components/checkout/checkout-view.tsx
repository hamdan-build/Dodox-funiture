"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Check,
  Lock,
  MapPin,
  Phone,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/forms/field";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { GlassSlideToConfirm } from "@/components/liquid-glass";
import { useI18n } from "@/components/providers/i18n-provider";
import { siteConfig } from "@/data/site";
import {
  TurnstileWidget,
  type TurnstileHandle,
} from "@/components/security/turnstile-widget";
import {
  fingerprintCheckoutPayload,
  submitOrderRequestToServer,
} from "@/lib/orders";
import { computeTotals, variantSummary } from "@/lib/pricing";
import { createCheckoutSchema, type CheckoutInput } from "@/lib/validation";
import { cn, isDynamicMediaSrc } from "@/lib/utils";
import { useMounted } from "@/hooks/use-mounted";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";
import type { DeliveryMethod } from "@/types";

const baseDistricts = [
  "Gasabo · Nyarutarama",
  "Gasabo · Kacyiru",
  "Gasabo · Kimihurura",
  "Gasabo · Gacuriro",
  "Gasabo · Kibagabaga",
  "Kicukiro · Kicukiro Centre",
  "Kicukiro · Niboye",
  "Nyarugenge · Nyarugenge Centre",
  "Nyarugenge · Nyamirambo",
];

export function CheckoutView() {
  const router = useRouter();
  const { dict, f, formatRwf } = useI18n();
  const mounted = useMounted();
  const items = useCartStore((state) => state.items);
  const promoCode = useCartStore((state) => state.promoCode);
  const serverPromo = useCartStore((state) => state.serverPromo);
  const care = useCartStore((state) => state.careProtection);
  const clearCart = useCartStore((state) => state.clear);
  const pushToast = useUiStore((state) => state.pushToast);
  const [submitting, setSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileHandle>(null);
  // One idempotency key per distinct checkout payload: retries of the same
  // submission reuse the key (server dedupes), edited carts get a fresh one.
  const idempotencyRef = useRef<{ fingerprint: string; key: string } | null>(
    null,
  );

  const schema = useMemo(
    () => createCheckoutSchema(dict.forms.validation),
    [dict.forms.validation],
  );

  const deliveryOptions: {
    id: DeliveryMethod;
    title: string;
    description: string;
    meta: string;
    icon: typeof Truck;
  }[] = [
    {
      id: "kigali-white-glove",
      title: dict.checkout.methodWhiteGloveTitle,
      description: dict.checkout.methodWhiteGloveDesc,
      meta: dict.checkout.methodWhiteGloveMeta,
      icon: Truck,
    },
    {
      id: "regional-courier",
      title: dict.checkout.methodRegionalTitle,
      description: dict.checkout.methodRegionalDesc,
      meta: dict.checkout.methodRegionalMeta,
      icon: MapPin,
    },
  ];

  const totals = computeTotals({
    items,
    promoCode,
    serverPromo,
    careProtection: care,
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      city: "Kigali",
      district: baseDistricts[0],
      address: "",
      landmark: "",
      deliveryMethod: "kigali-white-glove",
      notes: "",
      consent: false as unknown as true,
    },
  });

  const deliveryMethod = watch("deliveryMethod");

  if (!mounted) {
    return (
      <div className="container-shell py-12">
        <h1 className="sr-only">{dict.checkout.title}</h1>
        <Skeleton className="h-8 w-52" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
          <Skeleton className="h-[520px] w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  if (items.length === 0 && !submitting) {
    return (
      <div className="container-shell py-12 sm:py-16">
        <EmptyState
          icon={<Lock size={20} strokeWidth={1.3} aria-hidden="true" />}
          title={dict.checkout.emptyTitle}
          description={dict.checkout.emptyDesc}
          action={dict.cart.drawerExplore}
          actionHref="/shop"
        />
      </div>
    );
  }

  const onSubmit = async (values: CheckoutInput) => {
    setSubmitting(true);
    try {
      const lines = items.map((item) => ({
        slug: item.slug,
        quantity: item.quantity,
        selections: item.selections.map((s) => ({
          groupId: s.groupId,
          optionId: s.optionId,
        })),
      }));
      const fingerprint = fingerprintCheckoutPayload(
        JSON.stringify({ values, lines, care, promoCode }),
      );
      if (
        !idempotencyRef.current ||
        idempotencyRef.current.fingerprint !== fingerprint
      ) {
        idempotencyRef.current = {
          fingerprint,
          key: crypto.randomUUID(),
        };
      }

      const order = await submitOrderRequestToServer({
        customer: {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          phone: values.phone,
          city: values.city,
          district: values.district,
          address: values.address,
          landmark: values.landmark || undefined,
          deliveryMethod: values.deliveryMethod,
          notes: values.notes || undefined,
        },
        lines,
        careProtection: care,
        promoCode: promoCode ?? undefined,
        turnstileToken: turnstileToken ?? undefined,
        idempotencyKey: idempotencyRef.current.key,
      });

      idempotencyRef.current = null;
      clearCart();
      pushToast({
        title: dict.checkout.toastReceivedTitle,
        description: f(dict.checkout.toastReceivedDesc, {
          ref: order.reference,
        }),
        variant: "success",
      });
      router.push(
        `/checkout/confirmation?ref=${encodeURIComponent(order.reference)}`,
      );
    } catch (err) {
      setSubmitting(false);
      // Entered details are preserved (react-hook-form state) — refresh the
      // security challenge so a retry can succeed with a fresh token.
      turnstileRef.current?.reset();
      setTurnstileToken(null);
      pushToast({
        title: dict.checkout.toastErrorTitle,
        description:
          err instanceof Error ? err.message : dict.checkout.toastErrorFallback,
        variant: "error",
      });
      throw err;
    }
  };

  return (
    <div className="container-shell pb-16 pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{dict.checkout.eyebrow}</p>
          <h1 className="mt-2 font-display text-[34px] leading-none text-fg-primary sm:text-[42px]">
            {dict.checkout.title}
          </h1>
        </div>
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-fg-muted transition-colors hover:text-accent"
        >
          <ArrowLeft size={11} strokeWidth={1.5} aria-hidden="true" />
          {dict.checkout.returnToBag}
        </Link>
      </div>

      <div className="mt-5 flex items-start gap-2.5 border border-border-default bg-bg-raised/60 px-4 py-3">
        <Lock
          size={13}
          strokeWidth={1.5}
          className="mt-0.5 shrink-0 text-accent"
          aria-hidden="true"
        />
        <p className="text-[11px] leading-relaxed text-fg-secondary">
          <strong className="font-medium text-fg-primary">
            {dict.checkout.noPaymentStrong}
          </strong>{" "}
          {dict.checkout.noPaymentBody}
        </p>
      </div>

      <form
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event).catch(() => undefined);
        }}
        noValidate
        className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px] xl:gap-8"
      >
        <div className="space-y-4">
          <section className="border border-border-default bg-bg-card p-4 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-accent/45 text-[11px] text-accent">
                01
              </span>
              <h2 className="font-display text-xl text-fg-primary">
                {dict.checkout.step1Title}
              </h2>
            </div>
            <p className="mt-1.5 pl-8.5 text-[11px] text-fg-muted">
              {dict.checkout.step1Hint}
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <TextField
                label={dict.checkout.firstName}
                autoComplete="given-name"
                error={errors.firstName?.message}
                {...register("firstName")}
              />
              <TextField
                label={dict.checkout.lastName}
                autoComplete="family-name"
                error={errors.lastName?.message}
                {...register("lastName")}
              />
              <TextField
                label={dict.checkout.emailAddress}
                type="email"
                autoComplete="email"
                error={errors.email?.message}
                {...register("email")}
              />
              <TextField
                label={dict.checkout.telephone}
                type="tel"
                autoComplete="tel"
                placeholder="+250 7xx xxx xxx"
                error={errors.phone?.message}
                {...register("phone")}
              />
            </div>
          </section>

          <section className="border border-border-default bg-bg-card p-4 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-accent/45 text-[11px] text-accent">
                02
              </span>
              <h2 className="font-display text-xl text-fg-primary">
                {dict.checkout.step2Title}
              </h2>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <TextField
                label={dict.checkout.city}
                autoComplete="address-level2"
                error={errors.city?.message}
                {...register("city")}
              />
              <SelectField
                label={dict.checkout.district}
                error={errors.district?.message}
                {...register("district")}
              >
                {baseDistricts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
                <option value="Outside Kigali">
                  {dict.checkout.outsideKigali}
                </option>
              </SelectField>
              <TextField
                label={dict.checkout.deliveryAddress}
                autoComplete="street-address"
                className="sm:col-span-2"
                placeholder={dict.checkout.deliveryAddressPlaceholder}
                error={errors.address?.message}
                {...register("address")}
              />
              <TextField
                label={dict.checkout.landmark}
                className="sm:col-span-2"
                placeholder={dict.checkout.landmarkPlaceholder}
                error={errors.landmark?.message}
                {...register("landmark")}
              />
            </div>

            <fieldset className="mt-5">
              <legend className="field-label">
                {dict.checkout.deliveryMethod}
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {deliveryOptions.map((option) => (
                  <label
                    key={option.id}
                    className={cn(
                      "flex cursor-pointer flex-col border p-3.5 transition-colors",
                      deliveryMethod === option.id
                        ? "border-accent bg-bg-selected ring-1 ring-inset ring-accent/30"
                        : "border-border-default bg-bg-input hover:border-border-strong",
                    )}
                  >
                    <input
                      type="radio"
                      value={option.id}
                      className="sr-only"
                      {...register("deliveryMethod")}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-[11.5px] font-medium text-fg-primary">
                        <option.icon
                          size={14}
                          strokeWidth={1.4}
                          className="text-accent"
                          aria-hidden="true"
                        />
                        {option.title}
                      </span>
                      {deliveryMethod === option.id ? (
                        <Check
                          size={14}
                          strokeWidth={2}
                          className="text-accent"
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-fg-muted">
                      {option.description}
                    </p>
                    <span className="mt-2 text-[11px] uppercase tracking-[0.1em] text-fg-secondary">
                      {option.meta}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <TextAreaField
              label={dict.checkout.notesLabel}
              className="mt-4"
              rows={3}
              placeholder={dict.checkout.notesPlaceholder}
              error={errors.notes?.message}
              {...register("notes")}
            />
          </section>

          <section className="border border-border-default bg-bg-card p-4 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-accent/45 text-[11px] text-accent">
                03
              </span>
              <h2 className="font-display text-xl text-fg-primary">
                {dict.checkout.step3Title}
              </h2>
            </div>
            <div className="mt-4 space-y-3">
              <ul className="divide-y divide-border-default border border-border-default bg-bg-input">
                {items.map((item) => (
                  <li key={item.key} className="flex items-center gap-3 p-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-bg-raised">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized={isDynamicMediaSrc(item.image)}
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] text-fg-primary">
                        {item.name}
                      </p>
                      <p className="truncate text-[11px] text-fg-muted">
                        {variantSummary(item.selections)} ·{" "}
                        {f(dict.checkout.qtyShort, { qty: item.quantity })}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] tabular-nums text-fg-primary">
                      {formatRwf(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <CheckboxField
                label={dict.checkout.consentText}
                error={errors.consent?.message}
                {...register("consent")}
              />
            </div>

            <TurnstileWidget
              ref={turnstileRef}
              action="checkout"
              onTokenChange={setTurnstileToken}
              className="mt-5"
            />
            {/* Liquid Glass pilot (Phase 4): slide-to-confirm drives the exact
                same react-hook-form submit path as the previous button —
                validation, Turnstile, idempotency and order submission are
                untouched. Keyboard: arrows/End/Home; springs back on error. */}
            <GlassSlideToConfirm
              className="mt-5"
              fillClassName="bg-accent text-fg-on-accent"
              disabled={submitting}
              hint
              pendingLabel={dict.checkout.submittingRequest}
              onConfirm={() =>
                new Promise<void>((resolve, reject) => {
                  let invalid = false;
                  handleSubmit(onSubmit, () => {
                    invalid = true;
                    // React Hook Form publishes formState.errors only AFTER
                    // onInvalid returns (v7.66 emits state.next({errors}) at
                    // the end of handleSubmit); rejecting synchronously here
                    // would skip that emission and no field errors would
                    // render. Defer the rejection one macrotask so the errors
                    // land first, then spring the slide back.
                    setTimeout(() => reject(new Error("validation")), 0);
                  })().then(
                    () => {
                      if (!invalid) resolve();
                    },
                    (error: unknown) => reject(error),
                  );
                })
              }
            >
              {dict.checkout.submitRequest}
            </GlassSlideToConfirm>
            <p className="mt-2.5 text-center text-[11px] leading-relaxed text-fg-muted">
              {dict.checkout.secureRecordNote}
            </p>
          </section>
        </div>

        <aside>
          <div className="border border-border-default bg-bg-card lg:sticky lg:top-[100px]">
            <div className="flex items-center justify-between border-b border-border-default px-5 py-4">
              <h2 className="font-display text-[21px] text-fg-primary">
                {dict.cart.summaryTitle}
              </h2>
              <span className="text-[11px] uppercase tracking-[0.1em] text-fg-muted">
                {f(
                  totals.itemCount === 1
                    ? dict.checkout.itemsSingular
                    : dict.checkout.itemsPlural,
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
                  <span className="text-fg-muted">
                    {f(dict.cart.drawerPrivilege, { code: promoCode ?? "" })}
                  </span>
                  <span className="tabular-nums text-accent">
                    −{formatRwf(totals.discount)}
                  </span>
                </div>
              ) : null}
              {totals.careProtection > 0 ? (
                <div className="flex items-center justify-between">
                  <span className="text-fg-muted">{dict.cart.careTitle}</span>
                  <span className="tabular-nums text-fg-primary">
                    {formatRwf(totals.careProtection)}
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">
                  {dict.checkout.kigaliLogisticsShort}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-status-success-fg">
                  {dict.common.free}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-border-default pb-3">
                <span className="text-fg-muted">{dict.checkout.vatShort}</span>
                <span className="tabular-nums text-fg-muted">
                  {formatRwf(totals.vatIncluded)}
                </span>
              </div>
            </div>
            <div className="border-t border-border-default bg-bg-raised/60 px-5 py-5">
              <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.cart.totalInvestment}
              </p>
              <p className="mt-1 font-display text-[30px] leading-none tabular-nums text-fg-primary">
                {formatRwf(totals.total)}
              </p>
              <p className="mt-2 text-[11px] leading-relaxed text-fg-muted">
                {dict.checkout.noPaymentNowNote}
              </p>
            </div>
            <div className="border-t border-border-default px-5 py-4">
              <p className="flex items-start gap-2 text-[11px] leading-relaxed text-fg-muted">
                <Phone
                  size={12}
                  strokeWidth={1.4}
                  className="mt-0.5 shrink-0 text-accent"
                  aria-hidden="true"
                />
                {f(dict.checkout.speakFirstNote, {
                  phone: siteConfig.contact.phone,
                })}
              </p>
              <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-fg-muted">
                <Sparkles
                  size={12}
                  strokeWidth={1.4}
                  className="mt-0.5 shrink-0 text-accent"
                  aria-hidden="true"
                />
                {dict.checkout.serverVerifiedNote}
              </p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
