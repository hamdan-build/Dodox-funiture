import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "dark"
  | "outline"
  | "light"
  | "ghost"
  | "danger"
  | "link";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 font-medium uppercase tracking-[0.16em] transition-colors duration-200 disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-fg-on-accent hover:bg-accent-hover active:bg-accent-active shadow-[0_1px_0_rgba(0,0,0,0.04)]",
  dark: "bg-fg-primary text-fg-inverse hover:opacity-90 active:opacity-80",
  outline:
    "border border-fg-primary/30 bg-transparent text-fg-primary hover:border-fg-primary hover:bg-fg-primary hover:text-fg-inverse active:opacity-85",
  light:
    "border border-border-default bg-bg-card text-fg-primary hover:border-border-strong hover:bg-bg-hover active:bg-bg-active",
  ghost:
    "bg-transparent text-fg-primary hover:bg-bg-hover active:bg-bg-active",
  danger:
    "border border-status-error-border bg-status-error-bg text-status-error-fg hover:opacity-90 active:opacity-80",
  link: "bg-transparent px-0 text-fg-primary underline decoration-border-default underline-offset-4 hover:text-accent hover:decoration-accent",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 px-4 py-1.5 text-[10px]",
  md: "min-h-11 px-6 py-2 text-[10px] sm:text-[11px]",
  lg: "min-h-[52px] px-8 py-2.5 text-[11px]",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    base,
    variants[variant],
    variant === "link" ? "" : sizes[size],
    className,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonStyles({ variant, size, className })}
      {...props}
    >
      {loading ? (
        <Loader2 size={14} strokeWidth={1.6} className="animate-spin" aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
}
