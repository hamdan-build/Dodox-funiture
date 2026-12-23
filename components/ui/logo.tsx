"use client";

import Link from "next/link";
import { useI18n } from "@/components/providers/i18n-provider";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

// Symbol is drawn from a single mono silhouette file through a CSS mask, so the
// mark follows `currentColor` (light/dark tokens) and the final official SVG can
// be swapped into public/brand/ without touching this component.
// See public/brand/README.md — the current artwork is a TEMPORARY vector of the
// approved Concept A four-piece interlocking mark.
const symbolMask = {
  WebkitMaskImage: "url(/brand/xirel-symbol-mono.svg)",
  maskImage: "url(/brand/xirel-symbol-mono.svg)",
  WebkitMaskSize: "contain",
  maskSize: "contain",
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
  WebkitMaskPosition: "center",
  maskPosition: "center",
} as const;

export function Logo({
  className,
  size = "default",
  variant = "horizontal",
  onClick,
}: {
  className?: string;
  size?: "default" | "small";
  variant?: "horizontal" | "stacked" | "symbol";
  onClick?: () => void;
}) {
  const { dict } = useI18n();
  const isSmall = size === "small";

  const symbol = (
    <span
      aria-hidden="true"
      className={cn(
        "block shrink-0 bg-current text-fg-primary transition-colors group-hover:text-accent",
        isSmall ? "h-7 w-8" : "h-9 w-10 sm:h-10 sm:w-11",
      )}
      style={symbolMask}
    />
  );

  if (variant === "symbol") {
    return (
      <Link
        href="/"
        onClick={onClick}
        className={cn("group inline-flex leading-none", className)}
        aria-label={dict.common.homeAria}
      >
        {symbol}
      </Link>
    );
  }

  const wordmark = (
    <span
      className={cn(
        "flex flex-col leading-none",
        variant === "stacked" ? "items-center" : "items-start",
      )}
    >
      <span
        className={cn(
          "font-display font-medium tracking-[0.22em] text-fg-primary transition-colors group-hover:text-accent",
          variant === "stacked" && "text-center",
          isSmall ? "text-[19px]" : "text-[26px] sm:text-[30px]",
        )}
      >
        {siteConfig.wordmark}
      </span>
      {!isSmall && (
        <span
          className={cn(
            "mt-1.5 font-sans text-[11px] font-medium uppercase leading-none tracking-[0.34em] text-fg-muted",
            variant === "stacked" ? "pl-0 text-center" : "pl-[2px]",
          )}
        >
          {siteConfig.wordmarkSuffix}
        </span>
      )}
    </span>
  );

  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn(
        "group inline-flex leading-none",
        variant === "stacked"
          ? "flex-col items-center gap-2"
          : "items-center gap-2.5 sm:gap-3",
        className,
      )}
      aria-label={dict.common.homeAria}
    >
      {symbol}
      {wordmark}
    </Link>
  );
}
