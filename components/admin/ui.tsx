"use client";

import { useEffect } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, X } from "lucide-react";
import { CountUp } from "@/components/admin/count-up";
import { useI18n } from "@/components/providers/i18n-provider";
import { translateStatus } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type SemanticTone = "success" | "warning" | "info" | "error" | "accent" | "neutral";

const STATUS_TONE_MAP: Record<string, SemanticTone> = {
  // Orders
  received: "accent",
  under_review: "warning",
  confirmed: "success",
  in_production: "info",
  ready: "info",
  out_for_delivery: "info",
  delivered: "success",
  cancelled: "neutral",
  rejected: "error",

  // Products & Content
  published: "success",
  active: "success",
  subscribed: "success",
  draft: "neutral",
  archived: "neutral",
  inactive: "neutral",
  unsubscribed: "neutral",

  // Availability & stock
  "in-stock": "success",
  in_stock: "success",
  healthy: "success",
  "made-to-order": "accent",
  "pre-order": "info",
  low_stock: "warning",
  "out-of-stock": "error",
  out_of_stock: "error",

  // Enquiries, payments & POs
  new: "accent",
  open: "warning",
  in_review: "warning",
  reviewing: "warning",
  quoted: "info",
  quotation_prepared: "info",
  awaiting_customer: "warning",
  awaiting_transfer: "warning",
  pending: "warning",
  partially_paid: "warning",
  paid: "success",
  accepted: "success",
  converted: "success",
  completed: "success",
  replied: "success",
  closed: "neutral",
  refunded: "neutral",
  ordered: "info",
  partially_received: "warning",
  unpaid_request: "neutral",
};

const TONE_CLASSES: Record<SemanticTone, string> = {
  success:
    "border-status-success-border bg-status-success-bg text-status-success-fg",
  warning:
    "border-status-warning-border bg-status-warning-bg text-status-warning-fg",
  info: "border-status-info-border bg-status-info-bg text-status-info-fg",
  error: "border-status-error-border bg-status-error-bg text-status-error-fg",
  accent: "border-border-strong bg-peach text-peach-ink",
  neutral: "border-border-default bg-bg-raised text-fg-secondary",
};

const TONE_DOT_CLASSES: Record<SemanticTone, string> = {
  success: "bg-status-success-fg",
  warning: "bg-status-warning-fg",
  info: "bg-status-info-fg",
  error: "bg-status-error-fg",
  accent: "bg-accent",
  neutral: "bg-fg-muted",
};

export function formatStatusLabel(status: string): string {
  return status.replace(/[_-]+/g, " ");
}

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: string;
  label?: string;
  className?: string;
}) {
  const { dict } = useI18n();
  const key = status.trim().toLowerCase();
  const tone: SemanticTone = STATUS_TONE_MAP[key] ?? "neutral";
  const resolvedLabel = label ?? translateStatus(dict, status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border px-2 py-0.5 text-[12px] font-medium",
        TONE_CLASSES[tone],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-1.5 w-1.5 shrink-0 rounded-full", TONE_DOT_CLASSES[tone])}
      />
      <span>{resolvedLabel}</span>
    </span>
  );
}

export function MetricCard({
  label,
  value,
  numeric,
  format = "int",
  locale,
  subtext,
  icon,
  accent = "default",
  delta,
  revealDelayMs,
}: {
  label: string;
  value?: React.ReactNode;
  /** When set, the figure counts up once on entry (reference motion C). */
  numeric?: number;
  format?: "int" | "rwf";
  locale?: import("@/lib/i18n/config").Locale;
  subtext?: string;
  icon?: React.ReactNode;
  accent?: "default" | "bronze" | "forest" | "warning";
  /** Real period-over-period chip, e.g. +12% vs previous 7 days. */
  delta?: React.ReactNode;
  /** Entrance delay in ms — reference staggers KPI cards by 45ms. */
  revealDelayMs?: number;
}) {
  // Reference KPI anatomy: label + tinted icon chip on one line, the figure
  // below, then a delta/subtext row. Hairline border, white surface, no
  // gradient — the colour lives in the icon chip only.
  return (
    <div
      className="border border-border-default bg-bg-card p-4 shadow-[var(--shadow-card)]"
      data-reveal={revealDelayMs === undefined ? undefined : ""}
      style={
        revealDelayMs === undefined
          ? undefined
          : ({ "--reveal-delay": `${revealDelayMs}ms` } as React.CSSProperties)
      }
    >
      <div className="flex items-start justify-between gap-3">
        <p className="pt-1 text-[12px] font-medium leading-snug text-fg-secondary">
          {label}
        </p>
        {icon ? (
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px]",
              accent === "warning"
                ? "bg-status-warning-bg text-status-warning-fg"
                : accent === "forest"
                  ? "bg-status-success-bg text-status-success-fg"
                  : accent === "bronze"
                    ? "bg-peach text-peach-ink"
                    : "bg-bg-raised text-fg-secondary",
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-display text-[26px] leading-none tabular-nums text-fg-primary">
        {numeric !== undefined ? (
          <CountUp value={numeric} format={format} locale={locale} />
        ) : typeof value === "string" || typeof value === "number" ? (
          <span className="tabular-nums">{value}</span>
        ) : (
          (value ?? null)
        )}
      </p>
      {delta || subtext ? (
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          {delta}
          {subtext ? (
            <p className="text-[12px] leading-snug text-fg-muted">{subtext}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 border-b border-border-default pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-fg-muted">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1 font-display text-[24px] leading-tight text-fg-primary sm:text-[27px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-fg-muted">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}

export function AdminEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-border-default bg-bg-card/80 px-6 py-12 text-center">
      <p className="font-display text-xl text-fg-primary">{title}</p>
      <p className="mt-2 max-w-md text-[12px] leading-relaxed text-fg-muted">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function AdminModal({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidth = "max-w-xl",
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  const { dict } = useI18n();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-overlay p-4 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "max-h-[90vh] w-full overflow-y-auto border border-border-default bg-bg-card shadow-[var(--shadow-modal)]",
          maxWidth,
        )}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border-default bg-bg-card px-5 py-4">
          <div>
            <h2 className="font-display text-2xl text-fg-primary">{title}</h2>
            {subtitle ? (
              <p className="mt-0.5 text-[11.5px] text-fg-muted">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center border border-border-default bg-bg-input text-fg-muted transition-colors duration-200 hover:border-accent hover:bg-bg-hover hover:text-fg-primary active:bg-bg-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            aria-label={dict.common.closeDialog}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { dict } = useI18n();
  if (!open) return null;

  return (
    <AdminModal open={open} title={title} onClose={onCancel} maxWidth="max-w-md">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border",
            destructive
              ? "border-status-error-border bg-status-error-bg text-status-error-fg"
              : "border-border-default bg-bg-raised text-accent",
          )}
        >
          <AlertTriangle size={16} aria-hidden="true" />
        </span>
        <p className="text-[12.5px] leading-relaxed text-fg-secondary">
          {description}
        </p>
      </div>
      <div className="mt-6 flex justify-end gap-2 border-t border-border-default pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className={adminSecondaryBtn}
        >
          {dict.common.cancel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className={cn(
            "inline-flex h-9 items-center justify-center px-4 text-[12px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-60",
            destructive
              ? "border border-status-error-border bg-status-error-bg text-status-error-fg hover:opacity-90 focus-visible:outline-status-error-fg"
              : "bg-accent text-fg-on-accent hover:bg-accent-hover active:bg-accent-active focus-visible:outline-focus-ring",
          )}
        >
          {loading
            ? dict.common.submitting
            : confirmLabel ?? dict.common.confirm}
        </button>
      </div>
    </AdminModal>
  );
}

export function AdminPagination({
  page,
  totalPages,
  total,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}) {
  const { dict, f } = useI18n();
  if (totalPages <= 1) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-default pt-4 text-[12px] text-fg-muted">
      <span>
        {f(dict.common.pageOf, { page, totalPages, total })}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={adminCompactBtn}
        >
          <ChevronLeft size={12} aria-hidden="true" />
          {dict.common.previous}
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={adminCompactBtn}
        >
          {dict.common.next}
          <ChevronRight size={12} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export const adminInputClass =
  "h-10 w-full border border-border-input bg-bg-input px-3 text-[12.5px] text-fg-primary placeholder:text-fg-muted/70 transition-colors duration-150 hover:border-border-strong focus:border-border-focus focus:bg-bg-card focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:bg-bg-disabled disabled:text-fg-disabled disabled:opacity-70";

export const adminSelectClass =
  "h-10 w-full border border-border-input bg-bg-input px-3 text-[12.5px] text-fg-primary transition-colors duration-150 hover:border-border-strong focus:border-border-focus focus:bg-bg-card focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:bg-bg-disabled disabled:text-fg-disabled disabled:opacity-70";

export const adminTextareaClass =
  "w-full border border-border-input bg-bg-input p-3 text-[12.5px] leading-relaxed text-fg-primary placeholder:text-fg-muted/70 transition-colors duration-150 hover:border-border-strong focus:border-border-focus focus:bg-bg-card focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:bg-bg-disabled disabled:text-fg-disabled disabled:opacity-70";

export const adminSearchInputClass =
  "h-9 w-full border border-border-input bg-bg-card pl-9 pr-3 text-[12px] text-fg-primary placeholder:text-fg-muted/70 transition-colors duration-150 hover:border-border-strong focus:border-border-focus focus:bg-bg-input focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export const adminPrimaryBtn =
  "inline-flex h-9 items-center justify-center gap-1.5 bg-accent px-4 text-[12px] font-medium text-fg-on-accent transition-colors duration-200 hover:bg-accent-hover active:bg-accent-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:pointer-events-none disabled:opacity-55";

export const adminDarkBtn =
  "inline-flex h-9 items-center justify-center gap-1.5 bg-fg-primary px-4 text-[12px] font-medium text-fg-inverse transition-colors duration-200 hover:bg-accent hover:text-fg-on-accent active:bg-accent-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:pointer-events-none disabled:opacity-55";

export const adminSecondaryBtn =
  "inline-flex h-9 items-center justify-center gap-1.5 border border-border-default bg-bg-card px-3.5 text-[12px] font-medium text-fg-primary transition-colors duration-200 hover:border-accent hover:bg-bg-hover active:bg-bg-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:pointer-events-none disabled:opacity-55";

export const adminCompactBtn =
  "inline-flex h-7 items-center justify-center gap-1 border border-border-default bg-bg-input px-2.5 text-[12px] font-medium text-fg-primary transition-colors duration-200 hover:border-accent hover:bg-bg-hover active:bg-bg-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:pointer-events-none disabled:opacity-50";

export const adminCompactDarkBtn =
  "inline-flex h-7 items-center justify-center gap-1 bg-fg-primary px-2.5 text-[12px] font-medium text-fg-inverse transition-colors duration-200 hover:bg-accent hover:text-fg-on-accent active:bg-accent-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:pointer-events-none disabled:opacity-50";

export const adminIconBtn =
  "inline-flex h-7 w-7 items-center justify-center border border-border-default bg-bg-input text-fg-muted transition-colors duration-200 hover:border-accent hover:bg-bg-hover hover:text-fg-primary active:bg-bg-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:pointer-events-none disabled:opacity-40";

export const adminDangerIconBtn =
  "inline-flex h-7 w-7 items-center justify-center border border-border-default bg-bg-input text-fg-muted transition-colors duration-200 hover:border-status-error-border hover:bg-status-error-bg hover:text-status-error-fg active:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-status-error-fg disabled:pointer-events-none disabled:opacity-40";

export function adminTabClass(active: boolean): string {
  return cn(
    "inline-flex h-8 items-center justify-center gap-1.5 border px-3.5 text-[12px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
    active
      ? "border-fg-primary bg-fg-primary text-bg-card"
      : "border-border-default bg-bg-card text-fg-secondary hover:border-border-strong hover:bg-bg-hover hover:text-fg-primary active:bg-bg-active",
  );
}

export function adminFilterPillClass(active: boolean): string {
  return cn(
    "inline-flex h-8 items-center justify-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
    active
      ? "border-fg-primary bg-fg-primary text-bg-card"
      : "border-border-default bg-bg-card text-fg-secondary hover:border-border-strong hover:bg-bg-hover hover:text-fg-primary active:bg-bg-active",
  );
}
