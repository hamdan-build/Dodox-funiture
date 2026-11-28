"use client";

import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const controlStyles =
  "w-full border border-border-input bg-bg-input px-4 py-3 text-[14px] text-fg-primary placeholder:text-fg-muted/70 transition-colors hover:border-border-strong focus:border-border-focus focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring/25 disabled:cursor-not-allowed disabled:bg-bg-disabled disabled:text-fg-disabled disabled:opacity-70";

function FieldShell({
  id,
  label,
  error,
  hint,
  children,
  className,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  return (
    <div className={cn("w-full", className)}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children}
      {error ? (
        <p
          id={errorId}
          className="mt-1.5 text-[12px] font-medium text-status-error-fg"
          role="alert"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-[11px] text-fg-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface BaseFieldProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
}

type InputProps = BaseFieldProps &
  InputHTMLAttributes<HTMLInputElement> & { id?: string };

export const TextField = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? props.name ?? generatedId;
    const describedBy = error
      ? `${inputId}-error`
      : hint
        ? `${inputId}-hint`
        : undefined;
    return (
      <FieldShell
        id={inputId}
        label={label}
        error={error}
        hint={hint}
        className={className}
      >
        <input
          id={inputId}
          ref={ref}
          className={cn(
            controlStyles,
            error &&
              "border-status-error-border focus:border-status-error-fg focus-visible:ring-status-error-fg/25",
          )}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...props}
        />
      </FieldShell>
    );
  },
);
TextField.displayName = "TextField";

type TextareaProps = BaseFieldProps &
  TextareaHTMLAttributes<HTMLTextAreaElement> & { id?: string };

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className, id, rows = 4, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? props.name ?? generatedId;
    const describedBy = error
      ? `${inputId}-error`
      : hint
        ? `${inputId}-hint`
        : undefined;
    return (
      <FieldShell
        id={inputId}
        label={label}
        error={error}
        hint={hint}
        className={className}
      >
        <textarea
          id={inputId}
          ref={ref}
          rows={rows}
          className={cn(
            controlStyles,
            "resize-y",
            error &&
              "border-status-error-border focus:border-status-error-fg focus-visible:ring-status-error-fg/25",
          )}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...props}
        />
      </FieldShell>
    );
  },
);
TextAreaField.displayName = "TextAreaField";

type SelectProps = BaseFieldProps &
  SelectHTMLAttributes<HTMLSelectElement> & { id?: string };

export const SelectField = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, className, id, children, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? props.name ?? generatedId;
    const describedBy = error
      ? `${inputId}-error`
      : hint
        ? `${inputId}-hint`
        : undefined;
    return (
      <FieldShell
        id={inputId}
        label={label}
        error={error}
        hint={hint}
        className={className}
      >
        <div className="relative">
          <select
            id={inputId}
            ref={ref}
            className={cn(
              controlStyles,
              "appearance-none pr-10",
              error &&
                "border-status-error-border focus:border-status-error-fg focus-visible:ring-status-error-fg/25",
            )}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            size={15}
            strokeWidth={1.6}
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-accent"
          />
        </div>
      </FieldShell>
    );
  },
);
SelectField.displayName = "SelectField";

type CheckboxProps = InputHTMLAttributes<HTMLInputElement> & {
  label: ReactNode;
  error?: string;
};

export const CheckboxField = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? props.name ?? generatedId;
    return (
      <div className={cn("w-full", className)}>
        <label
          htmlFor={inputId}
          className="group flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-fg-secondary"
        >
          <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
            <input
              id={inputId}
              type="checkbox"
              ref={ref}
              aria-invalid={Boolean(error)}
              className="peer h-4 w-4 shrink-0 cursor-pointer appearance-none border border-border-input bg-bg-input transition-colors hover:border-border-strong checked:border-accent checked:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-60"
              {...props}
            />
            <Check
              size={11}
              strokeWidth={2.8}
              aria-hidden="true"
              className="pointer-events-none absolute text-fg-on-accent opacity-0 transition-opacity peer-checked:opacity-100"
            />
          </span>
          <span>{label}</span>
        </label>
        {error ? (
          <p
            className="mt-1.5 pl-7 text-[12px] font-medium text-status-error-fg"
            role="alert"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
CheckboxField.displayName = "CheckboxField";

export function SwitchControl({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center justify-between gap-4 border border-border-default bg-bg-card px-4 py-3 transition-colors hover:border-border-strong",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <div>
        <p className="text-[13px] font-medium text-fg-primary">{label}</p>
        {description ? (
          <p className="mt-0.5 text-[11px] text-fg-muted">{description}</p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
          checked
            ? "border-accent bg-accent"
            : "border-border-strong bg-bg-raised",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block h-4 w-4 transform rounded-full transition-transform",
            checked
              ? "translate-x-5 bg-fg-on-accent"
              : "translate-x-1 bg-fg-primary",
          )}
        />
      </button>
    </label>
  );
}

export { controlStyles };
