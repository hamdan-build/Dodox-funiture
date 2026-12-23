"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import {
  LOCALE_DEFINITIONS,
  SUPPORTED_LOCALES,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({
  variant = "popover",
  align = "right",
  compact = false,
  className,
}: {
  variant?: "popover" | "segmented";
  align?: "left" | "right";
  compact?: boolean;
  className?: string;
}) {
  const { locale, setLocale, dict, isSwitching } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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
        aria-label={dict.common.languageSelectAria}
        className={cn(
          "inline-flex flex-wrap items-center border border-border-default bg-bg-card p-0.5",
          className,
        )}
      >
        {SUPPORTED_LOCALES.map((code) => {
          const info = LOCALE_DEFINITIONS[code];
          const selected = locale === code;
          return (
            <button
              key={code}
              type="button"
              disabled={isSwitching}
              onClick={() => setLocale(code)}
              aria-pressed={selected}
              lang={info.htmlLang}
              className={cn(
                "inline-flex min-h-8 items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium tracking-[0.06em] transition-colors disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                selected
                  ? "bg-accent text-fg-on-accent"
                  : "text-fg-secondary hover:bg-bg-hover hover:text-fg-primary",
              )}
            >
              <span className="uppercase opacity-75">{info.shortCode}</span>
              <span>{info.nativeName}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const activeInfo = LOCALE_DEFINITIONS[locale];

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={isSwitching}
        aria-label={`${dict.common.languageSelectAria}: ${activeInfo.nativeName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title={`${dict.common.languageLabel}: ${activeInfo.nativeName}`}
        className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-transparent px-2 text-[11px] font-medium tracking-[0.1em] text-fg-primary transition-colors hover:bg-bg-hover hover:text-accent disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        <Globe size={15} strokeWidth={1.5} aria-hidden="true" />
        <span className="uppercase">{activeInfo.shortCode}</span>
        {!compact ? (
          <span className="hidden text-[11px] font-normal tracking-normal text-fg-secondary xl:inline">
            {activeInfo.nativeName}
          </span>
        ) : null}
        <ChevronDown
          size={12}
          strokeWidth={1.6}
          className={cn(
            "text-fg-muted transition-transform duration-200",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={dict.common.languageSelectAria}
          className={cn(
            "absolute top-full z-50 mt-2 min-w-[186px] border border-border-default bg-bg-elevated p-1 shadow-[var(--shadow-elevated)] animate-fade-in",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-muted">
            {dict.common.languageLabel}
          </p>
          {SUPPORTED_LOCALES.map((code) => {
            const info = LOCALE_DEFINITIONS[code];
            const selected = locale === code;
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                lang={info.htmlLang}
                onClick={() => {
                  setLocale(code);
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
                  <span className="w-6 text-[11px] font-semibold uppercase tracking-[0.1em] text-fg-muted">
                    {info.shortCode}
                  </span>
                  <span>{info.nativeName}</span>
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
