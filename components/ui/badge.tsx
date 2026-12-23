import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone =
  | "peach"
  | "dark"
  | "sand"
  | "outline"
  | "bronze"
  | "success"
  | "warning"
  | "error"
  | "info";

export function Badge({
  children,
  tone = "peach",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  const tones: Record<BadgeTone, string> = {
    peach: "bg-peach text-peach-ink",
    dark: "bg-fg-primary text-fg-inverse",
    sand: "bg-bg-raised text-fg-primary",
    outline: "border border-border-default bg-bg-card text-fg-secondary",
    bronze: "bg-accent text-fg-on-accent",
    success:
      "border border-status-success-border bg-status-success-bg text-status-success-fg",
    warning:
      "border border-status-warning-border bg-status-warning-bg text-status-warning-fg",
    error:
      "border border-status-error-border bg-status-error-bg text-status-error-fg",
    info: "border border-status-info-border bg-status-info-bg text-status-info-fg",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium tracking-normal",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
