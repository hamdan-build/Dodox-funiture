"use client";

import { Minus, Plus } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { cn } from "@/lib/utils";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  size = "md",
  label,
  className,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  label?: string;
  className?: string;
}) {
  const { dict } = useI18n();
  const groupLabel = label ?? dict.common.quantity;
  const buttonSize = size === "sm" ? "h-9 w-9" : "h-11 w-11";

  return (
    <div
      className={cn(
        "inline-flex items-center border border-border-default bg-bg-card",
        className,
      )}
      role="group"
      aria-label={groupLabel}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className={cn(
          buttonSize,
          "flex items-center justify-center text-fg-primary transition-colors hover:bg-bg-hover active:bg-bg-active disabled:opacity-40",
        )}
        aria-label={dict.common.decreaseQuantity}
      >
        <Minus size={13} strokeWidth={1.6} aria-hidden="true" />
      </button>
      <span
        className={cn(
          "min-w-8 text-center text-[12px] tabular-nums text-fg-primary",
          size === "sm" ? "px-1" : "px-2",
        )}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className={cn(
          buttonSize,
          "flex items-center justify-center text-fg-primary transition-colors hover:bg-bg-hover active:bg-bg-active disabled:opacity-40",
        )}
        aria-label={dict.common.increaseQuantity}
      >
        <Plus size={13} strokeWidth={1.6} aria-hidden="true" />
      </button>
    </div>
  );
}
