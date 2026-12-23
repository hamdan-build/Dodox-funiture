"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { useI18n } from "@/components/providers/i18n-provider";
import { useMounted } from "@/hooks/use-mounted";
import type { ThemePreference } from "@/lib/theme/config";
import { cn } from "@/lib/utils";

export function ThemeSwitcher({
  variant = "popover",
  align = "right",
  className,
}: {
  variant?: "popover" | "segmented";
  align?: "left" | "right";
  className?: string;
}) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { dict } = useI18n();
  const mounted = useMounted();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const options: {
    value: ThemePreference;
    label: string;
    icon: typeof Sun;
  }[] = [
    { value: "light", label: dict.common.themeLight, icon: Sun },
    { value: "dark", label: dict.common.themeDark, icon: Moon },
    { value: "system", label: dict.common.themeSystem, icon: Monitor },
  ];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (variant === "segmented") {
    return (
      <div
        role="group"
        aria-label={dict.common.themeSelectAria}
        className={cn(
          "inline-flex items-center border border-border-default bg-bg-card p-0.5",
          className,
        )}
      >
        {options.map((opt) => {
          const Icon = opt.icon;
          const isActive = mounted && theme === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTheme(opt.value)}
              aria-pressed={isActive}
              className={cn(
                "inline-flex min-h-8 items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                isActive
                  ? "bg-accent text-fg-on-accent"
                  : "text-fg-secondary hover:bg-bg-hover hover:text-fg-primary",
              )}
            >
              <Icon size={12} strokeWidth={1.6} aria-hidden="true" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const ActiveIcon = !mounted
    ? Sun
    : theme === "system"
      ? Monitor
      : resolvedTheme === "dark"
        ? Moon
        : Sun;

  const currentLabel = !mounted
    ? dict.common.themeLabel
    : options.find((o) => o.value === theme)?.label ?? dict.common.themeLabel;

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`${dict.common.themeSelectAria}: ${currentLabel}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title={`${dict.common.themeLabel}: ${currentLabel}`}
        className="flex h-10 w-10 items-center justify-center rounded-sm border border-transparent text-fg-primary transition-colors hover:bg-bg-hover hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        <ActiveIcon size={17} strokeWidth={1.5} aria-hidden="true" />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={dict.common.themeSelectAria}
          className={cn(
            "absolute top-full z-50 mt-2 min-w-[164px] border border-border-default bg-bg-elevated p-1 shadow-[var(--shadow-elevated)] animate-fade-in",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-muted">
            {dict.common.themeLabel}
          </p>
          {options.map((opt) => {
            const Icon = opt.icon;
            const selected = mounted && theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  setTheme(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-3 px-2.5 py-2 text-left text-[12px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring",
                  selected
                    ? "bg-bg-selected font-medium text-fg-primary"
                    : "text-fg-secondary hover:bg-bg-hover hover:text-fg-primary",
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <Icon
                    size={13}
                    strokeWidth={1.6}
                    className={selected ? "text-accent" : "text-fg-muted"}
                    aria-hidden="true"
                  />
                  {opt.label}
                </span>
                {selected ? (
                  <Check
                    size={13}
                    strokeWidth={2}
                    className="text-accent"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
