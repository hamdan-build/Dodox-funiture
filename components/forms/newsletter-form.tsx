"use client";

import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check } from "lucide-react";
import { TextField } from "@/components/forms/field";
import {
  TurnstileWidget,
  type TurnstileHandle,
} from "@/components/security/turnstile-widget";
import { buttonStyles } from "@/components/ui/button";
import { useI18n } from "@/components/providers/i18n-provider";
import { createNewsletterSchema, type NewsletterInput } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui";

export function NewsletterForm({
  variant = "footer",
  className,
}: {
  variant?: "footer" | "panel";
  className?: string;
}) {
  const { dict, f } = useI18n();
  const [subscribed, setSubscribed] = useState(false);
  const pushToast = useUiStore((state) => state.pushToast);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileHandle>(null);

  const schema = useMemo(
    () => createNewsletterSchema(dict.forms.validation),
    [dict.forms.validation],
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<NewsletterInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: NewsletterInput) => {
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: values.email,
          source: variant === "panel" ? "journal_panel" : "footer",
          turnstileToken: turnstileToken ?? undefined,
        }),
      });
      const json = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        throw new Error(
          json.error?.message ?? dict.forms.newsletter.toastErrorTitle,
        );
      }
      setSubscribed(true);
      reset();
      pushToast({
        title: dict.forms.newsletter.toastSuccessTitle,
        description: f(dict.forms.newsletter.toastSuccessDesc, {
          email: values.email,
        }),
        variant: "success",
      });
    } catch (err) {
      turnstileRef.current?.reset();
      setTurnstileToken(null);
      pushToast({
        title: dict.forms.newsletter.toastErrorTitle,
        description:
          err instanceof Error
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    }
  };

  if (subscribed) {
    return (
      <div
        className={cn(
          "flex items-start gap-3 border border-accent/40 bg-bg-card px-4 py-3.5",
          className,
        )}
        role="status"
      >
        <Check
          size={15}
          strokeWidth={1.6}
          className="mt-0.5 text-accent"
          aria-hidden="true"
        />
        <div>
          <p className="text-[12px] font-medium text-fg-primary">
            {dict.forms.newsletter.onListTitle}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-fg-muted">
            {dict.forms.newsletter.onListDesc}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={cn("w-full", className)}
      noValidate
    >
      <TurnstileWidget
        ref={turnstileRef}
        action="newsletter"
        size="compact"
        onTokenChange={setTurnstileToken}
        className="mb-3"
      />
      <div
        className={cn(
          "flex",
          variant === "panel"
            ? "flex-col gap-3 sm:flex-row sm:items-end"
            : "flex-col gap-2 sm:flex-row",
        )}
      >
        <div className="flex-1">
          {variant === "panel" ? (
            <TextField
              label={dict.forms.newsletter.emailLabel}
              type="email"
              autoComplete="email"
              placeholder={dict.forms.newsletter.emailPlaceholder}
              error={errors.email?.message}
              {...register("email")}
            />
          ) : (
            <>
              <label className="sr-only" htmlFor="newsletter-email">
                {dict.forms.newsletter.emailLabel}
              </label>
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                placeholder={dict.forms.newsletter.footerPlaceholder}
                className="h-11 w-full border border-border-input bg-bg-input px-3 text-[12px] text-fg-primary placeholder:text-fg-muted/70 focus:border-border-focus focus:outline-none"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
              />
              {errors.email ? (
                <p
                  className="mt-1.5 text-[11px] font-medium text-status-error-fg"
                  role="alert"
                >
                  {errors.email.message}
                </p>
              ) : null}
            </>
          )}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className={buttonStyles({
            size: "md",
            className: cn(
              "shrink-0",
              variant === "footer" && "w-full sm:w-auto",
            ),
          })}
        >
          {isSubmitting
            ? dict.forms.newsletter.joining
            : dict.forms.newsletter.subscribe}
          <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-2 text-[10px] leading-relaxed text-fg-muted">
        {dict.forms.newsletter.privacyNote}
      </p>
    </form>
  );
}
