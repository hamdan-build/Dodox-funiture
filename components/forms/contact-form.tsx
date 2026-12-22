"use client";

import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import {
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/forms/field";
import {
  TurnstileWidget,
  type TurnstileHandle,
} from "@/components/security/turnstile-widget";
import { buttonStyles } from "@/components/ui/button";
import { useI18n } from "@/components/providers/i18n-provider";
import { createContactSchema, type ContactInput } from "@/lib/validation";
import { useUiStore } from "@/store/ui";

export function ContactForm() {
  const { dict, f } = useI18n();
  const [sent, setSent] = useState<
    (ContactInput & { reference: string }) | null
  >(null);
  const pushToast = useUiStore((state) => state.pushToast);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileHandle>(null);

  const schema = useMemo(
    () => createContactSchema(dict.forms.validation),
    [dict.forms.validation],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (values: ContactInput) => {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          turnstileToken: turnstileToken ?? undefined,
        }),
      });
      const json = (await res.json()) as {
        data?: { reference: string };
        error?: { message?: string };
      };
      if (!res.ok || !json.data?.reference) {
        throw new Error(json.error?.message ?? dict.forms.contact.toastError);
      }
      setSent({ ...values, reference: json.data.reference });
      reset();
      pushToast({
        title: dict.forms.contact.toastReceived,
        description: f(dict.forms.contact.toastReceivedDesc, {
          reference: json.data.reference,
        }),
        variant: "success",
      });
    } catch (err) {
      // Preserve all entered data (react-hook-form state is untouched) and
      // re-challenge the widget so the user can retry immediately.
      turnstileRef.current?.reset();
      setTurnstileToken(null);
      pushToast({
        title: dict.forms.contact.toastError,
        description:
          err instanceof Error
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    }
  };

  if (sent) {
    return (
      <div className="border border-border-default bg-bg-card p-6 sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-accent/45 bg-bg-app text-accent">
          <Check size={18} strokeWidth={1.6} aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-display text-2xl text-fg-primary">
          {f(dict.forms.contact.thankYou, {
            name: sent.name.split(" ")[0],
          })}
        </h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-fg-muted">
          {f(dict.forms.contact.loggedBody, {
            subject: sent.subject,
            reference: sent.reference,
            email: sent.email,
          })}
        </p>
        <button
          type="button"
          onClick={() => setSent(null)}
          className={buttonStyles({ className: "mt-5" })}
        >
          {dict.forms.contact.sendAnother}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="border border-border-default bg-bg-card p-5 sm:p-7"
    >
      <h2 className="font-display text-2xl text-fg-primary">
        {dict.forms.contact.heading}
      </h2>
      <p className="mt-1 text-[11.5px] text-fg-muted">
        {dict.forms.contact.subheading}
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <TextField
          label={dict.forms.contact.yourName}
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
        <TextField
          label={dict.forms.contact.emailAddress}
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <TextField
          label={dict.forms.contact.phoneOptional}
          type="tel"
          autoComplete="tel"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <SelectField
          label={dict.forms.contact.subject}
          error={errors.subject?.message}
          {...register("subject")}
        >
          <option value="">{dict.forms.contact.selectSubject}</option>
          {dict.forms.contact.subjects.map((subject) => (
            <option key={subject} value={subject}>
              {subject}
            </option>
          ))}
        </SelectField>
      </div>

      <TextAreaField
        label={dict.forms.contact.message}
        className="mt-3"
        rows={5}
        placeholder={dict.forms.contact.messagePlaceholder}
        error={errors.message?.message}
        {...register("message")}
      />

      <TurnstileWidget
        ref={turnstileRef}
        action="contact"
        onTokenChange={setTurnstileToken}
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className={buttonStyles({ size: "lg", className: "mt-4 w-full" })}
      >
        {isSubmitting ? (
          <>
            <Loader2 size={13} className="animate-spin" aria-hidden="true" />
            {dict.forms.contact.sending}
          </>
        ) : (
          <>
            {dict.forms.contact.sendBtn}
            <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
          </>
        )}
      </button>
      <p className="mt-2.5 text-center text-[9.5px] leading-relaxed text-fg-muted">
        {dict.forms.contact.deskHours}
      </p>
    </form>
  );
}
