"use client";

import { useEffect } from "react";
import { Check, CircleAlert, Info, X } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { useUiStore, type Toast } from "@/store/ui";
import { cn } from "@/lib/utils";

function ToastItem({ toast }: { toast: Toast }) {
  const { dict } = useI18n();
  const dismiss = useUiStore((state) => state.dismissToast);

  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(toast.id), 4800);
    return () => window.clearTimeout(timer);
  }, [toast.id, dismiss]);

  const Icon =
    toast.variant === "success"
      ? Check
      : toast.variant === "error"
        ? CircleAlert
        : Info;

  return (
    <div
      role={toast.variant === "error" ? "alert" : "status"}
      className={cn(
        "pointer-events-auto flex w-full max-w-sm items-start gap-3 border bg-bg-elevated p-4 shadow-[var(--shadow-elevated)] animate-fade-in",
        toast.variant === "error"
          ? "border-status-error-border"
          : toast.variant === "success"
            ? "border-status-success-border"
            : "border-border-default",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
          toast.variant === "error"
            ? "border-status-error-border bg-status-error-bg text-status-error-fg"
            : toast.variant === "success"
              ? "border-status-success-border bg-status-success-bg text-status-success-fg"
              : "border-status-info-border bg-status-info-bg text-status-info-fg",
        )}
      >
        <Icon size={13} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-fg-primary">{toast.title}</p>
        {toast.description ? (
          <p className="mt-1 text-[12px] leading-relaxed text-fg-secondary">
            {toast.description}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-bg-hover hover:text-fg-primary"
        aria-label={dict.common.dismissNotification}
      >
        <X size={14} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastRegion() {
  const toasts = useUiStore((state) => state.toasts);

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-24 z-[80] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
