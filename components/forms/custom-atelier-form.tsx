"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Check,
  ImagePlus,
  Loader2,
  Paperclip,
  X,
} from "lucide-react";
import {
  CheckboxField,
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
import { createAtelierSchema, type AtelierInput } from "@/lib/validation";
import { useUiStore } from "@/store/ui";

interface Attachment {
  id: string;
  name: string;
  url: string;
  file?: File;
}

export function CustomAtelierForm() {
  const { dict, f } = useI18n();
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [submitted, setSubmitted] = useState<AtelierInput | null>(null);
  const [reference, setReference] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pushToast = useUiStore((state) => state.pushToast);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileHandle>(null);

  const schema = useMemo(
    () => createAtelierSchema(dict.forms.validation),
    [dict.forms.validation],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AtelierInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      furnitureType: "",
      dimensions: "",
      materials: "",
      finish: "",
      budget: "",
      description: "",
      contactPreference: "email",
      consent: false as unknown as true,
    },
  });

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const incoming = Array.from(files)
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, 3 - attachments.length);
    if (incoming.length === 0) {
      pushToast({
        title: dict.forms.atelier.imagesOnlyTitle,
        description: dict.forms.atelier.imagesOnlyDesc,
        variant: "info",
      });
      return;
    }
    setAttachments((current) => [
      ...current,
      ...incoming.map((file) => ({
        id: `${file.name}-${Date.now()}`,
        name: file.name,
        url: URL.createObjectURL(file),
        file,
      })),
    ]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeAttachment = (id: string) => {
    setAttachments((current) => {
      const target = current.find((attachment) => attachment.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return current.filter((attachment) => attachment.id !== id);
    });
  };

  const onSubmit = async (values: AtelierInput) => {
    try {
      // ONE multipart submission: the server verifies the Turnstile token
      // before any attachment touches storage, so uploads can never happen
      // independently of a verified enquiry.
      const fd = new FormData();
      fd.append("name", values.name);
      fd.append("email", values.email);
      fd.append("phone", values.phone);
      fd.append("furnitureType", values.furnitureType);
      fd.append("dimensions", values.dimensions);
      fd.append("materials", values.materials);
      fd.append("finish", values.finish);
      fd.append("budget", values.budget);
      fd.append("description", values.description);
      fd.append("contactPreference", values.contactPreference);
      if (turnstileToken) fd.append("turnstileToken", turnstileToken);
      for (const att of attachments) {
        if (att.file) fd.append("files", att.file);
      }

      const res = await fetch("/api/atelier-enquiries", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: { reference: string };
        error?: { message?: string };
      };
      if (!res.ok || !json.data?.reference) {
        throw new Error(json.error?.message ?? dict.forms.atelier.toastError);
      }

      setReference(json.data.reference);
      setSubmitted(values);
      reset();
      setAttachments([]);
      pushToast({
        title: dict.forms.atelier.toastReceived,
        description: f(dict.forms.atelier.toastReceivedDesc, {
          reference: json.data.reference,
        }),
        variant: "success",
      });
    } catch (err) {
      // Keep every filled field and the uploaded references; just refresh
      // the security challenge so the user can retry.
      turnstileRef.current?.reset();
      setTurnstileToken(null);
      pushToast({
        title: dict.forms.atelier.toastError,
        description:
          err instanceof Error
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    }
  };

  if (submitted) {
    return (
      <div className="border border-border-default bg-bg-card p-6 sm:p-10">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/45 bg-bg-app text-accent">
          <Check size={20} strokeWidth={1.6} aria-hidden="true" />
        </span>
        <p className="eyebrow mt-5">{dict.forms.atelier.receivedEyebrow}</p>
        <h2 className="mt-2 font-display text-3xl leading-tight text-fg-primary sm:text-4xl">
          {f(dict.forms.atelier.thankYou, {
            name: submitted.name.split(" ")[0],
          })}
        </h2>
        <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-fg-muted">
          {f(dict.forms.atelier.receivedBody, { reference })}
        </p>

        <dl className="mt-6 grid gap-3 border-y border-border-default py-5 sm:grid-cols-2">
          {[
            [dict.forms.atelier.summaryPiece, submitted.furnitureType],
            [dict.forms.atelier.summarySize, submitted.dimensions],
            [dict.forms.atelier.summaryMaterial, submitted.materials],
            [dict.forms.atelier.summaryFinish, submitted.finish],
            [dict.forms.atelier.summaryBudget, submitted.budget],
            [dict.forms.atelier.summaryContact, submitted.contactPreference],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {label}
              </dt>
              <dd className="mt-1 text-[12px] text-fg-primary">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 border border-border-default bg-bg-input p-4">
          <p className="text-[11px] leading-relaxed text-fg-muted">
            <strong className="font-medium text-fg-primary">
              {dict.forms.atelier.workflowStrong}
            </strong>{" "}
            {dict.forms.atelier.workflowBody}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              setReference("");
            }}
            className={buttonStyles()}
          >
            {dict.forms.atelier.submitAnother}
          </button>
          <Link href="/shop" className={buttonStyles({ variant: "light" })}>
            {dict.forms.atelier.browseCollection}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="border border-border-default bg-bg-card p-5 sm:p-7"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border-default pb-4">
        <h2 className="font-display text-2xl text-fg-primary">
          {dict.forms.atelier.briefHeading}
        </h2>
        <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
          {dict.forms.atelier.stepLabel}
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <TextField
          label={dict.forms.atelier.yourName}
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
        <TextField
          label={dict.forms.atelier.emailAddress}
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <TextField
          label={dict.forms.atelier.phoneWhatsapp}
          type="tel"
          autoComplete="tel"
          placeholder="+250 7xx xxx xxx"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <SelectField
          label={dict.forms.atelier.pieceType}
          error={errors.furnitureType?.message}
          {...register("furnitureType")}
        >
          <option value="">{dict.forms.atelier.selectPiece}</option>
          {dict.forms.atelier.furnitureTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </SelectField>
        <TextField
          label={dict.forms.atelier.approxDimensions}
          placeholder={dict.forms.atelier.dimPlaceholder}
          error={errors.dimensions?.message}
          {...register("dimensions")}
        />
        <SelectField
          label={dict.forms.atelier.preferredMaterial}
          error={errors.materials?.message}
          {...register("materials")}
        >
          <option value="">{dict.forms.atelier.selectMaterial}</option>
          {dict.forms.atelier.materialOptions.map((material) => (
            <option key={material} value={material}>
              {material}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={dict.forms.atelier.finishPref}
          error={errors.finish?.message}
          {...register("finish")}
        >
          <option value="">{dict.forms.atelier.selectFinish}</option>
          {dict.forms.atelier.finishOptions.map((finish) => (
            <option key={finish} value={finish}>
              {finish}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={dict.forms.atelier.budgetLabel}
          error={errors.budget?.message}
          {...register("budget")}
        >
          <option value="">{dict.forms.atelier.selectBudget}</option>
          {dict.forms.atelier.budgetOptions.map((budget) => (
            <option key={budget} value={budget}>
              {budget}
            </option>
          ))}
        </SelectField>
      </div>

      <TextAreaField
        label={dict.forms.atelier.projectDesc}
        className="mt-3"
        rows={4}
        placeholder={dict.forms.atelier.projectDescPlaceholder}
        error={errors.description?.message}
        {...register("description")}
      />

      <div className="mt-4">
        <p className="field-label">{dict.forms.atelier.refImages}</p>
        <div className="flex flex-wrap items-center gap-2">
          {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="relative h-20 w-20 overflow-hidden border border-border-default bg-bg-raised"
            >
              <Image
                src={attachment.url}
                alt={attachment.name}
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => removeAttachment(attachment.id)}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-espresso/85 text-cream"
                aria-label={f(dict.forms.atelier.removeImageAria, {
                  name: attachment.name,
                })}
              >
                <X size={10} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>
          ))}
          {attachments.length < 3 ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-20 w-20 flex-col items-center justify-center gap-1 border border-dashed border-border-strong bg-bg-input text-fg-muted transition-colors hover:border-accent hover:text-accent"
            >
              <ImagePlus size={16} strokeWidth={1.4} aria-hidden="true" />
              <span className="text-[11px] uppercase tracking-[0.08em]">
                {dict.forms.atelier.addImage}
              </span>
            </button>
          ) : null}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(event) => handleFiles(event.target.files)}
          />
        </div>
        <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-fg-muted">
          <Paperclip size={10} strokeWidth={1.5} aria-hidden="true" />
          {dict.forms.atelier.refImagesHint}
        </p>
      </div>

      <fieldset className="mt-5">
        <legend className="field-label">
          {dict.forms.atelier.preferredContact}
        </legend>
        <div className="flex flex-wrap gap-2">
          {[
            { value: "email", label: dict.forms.atelier.contactEmail },
            { value: "phone", label: dict.forms.atelier.contactPhone },
            { value: "whatsapp", label: dict.forms.atelier.contactWhatsapp },
          ].map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-2 border border-border-default bg-bg-input px-3.5 py-2.5 text-[11px] text-fg-secondary transition-colors hover:border-border-strong has-[:checked]:border-accent has-[:checked]:bg-bg-selected has-[:checked]:text-fg-primary"
            >
              <input
                type="radio"
                value={option.value}
                className="sr-only"
                {...register("contactPreference")}
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <CheckboxField
          label={dict.forms.atelier.consentLabel}
          error={errors.consent?.message}
          {...register("consent")}
        />
      </div>

      <TurnstileWidget
        ref={turnstileRef}
        action="atelier_enquiry"
        onTokenChange={setTurnstileToken}
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className={buttonStyles({ size: "lg", className: "mt-5 w-full" })}
      >
        {isSubmitting ? (
          <>
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            {dict.forms.atelier.sendingEnquiry}
          </>
        ) : (
          <>
            {dict.forms.atelier.requestQuotation}
            <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
          </>
        )}
      </button>
      <p className="mt-2.5 text-center text-[11px] leading-relaxed text-fg-muted">
        {dict.forms.atelier.footerNote}
      </p>
    </form>
  );
}
