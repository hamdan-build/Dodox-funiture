"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { useDialog } from "@/hooks/use-dialog";
import { useLockBodyScroll } from "@/hooks/use-lock-body-scroll";
import { cn } from "@/lib/utils";

export function Drawer({
  open,
  onClose,
  title,
  side = "right",
  children,
  footer,
  widthClass = "max-w-md",
  labelledBy,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: "left" | "right" | "bottom";
  children: ReactNode;
  footer?: ReactNode;
  widthClass?: string;
  labelledBy?: string;
}) {
  const { dict } = useI18n();
  const panelRef = useDialog(open, onClose);
  useLockBodyScroll(open);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70]" role="presentation">
      <button
        type="button"
        aria-label={dict.common.closeDialog}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-overlay backdrop-blur-[2px] animate-fade-in"
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={labelledBy ? undefined : title}
        aria-labelledby={labelledBy}
        className={cn(
          "absolute flex flex-col border-border-default bg-bg-app shadow-[var(--shadow-modal)]",
          side === "bottom"
            ? "inset-x-0 bottom-0 max-h-[88vh] w-full border-t animate-fade-up"
            : side === "left"
              ? "inset-y-0 left-0 w-[88%] border-r animate-slide-in-left"
              : "inset-y-0 right-0 w-[92%] border-l animate-slide-in-right",
          side !== "bottom" && widthClass,
        )}
      >
        <header className="flex items-center justify-between gap-4 border-b border-border-default px-5 py-4 sm:px-6">
          <h2
            id={labelledBy}
            className="font-display text-xl text-fg-primary sm:text-2xl"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border-default text-fg-primary transition-colors hover:bg-bg-hover"
            aria-label={`${dict.common.close}: ${title}`}
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {children}
        </div>
        {footer ? (
          <div className="border-t border-border-default bg-bg-card px-5 py-4 sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
