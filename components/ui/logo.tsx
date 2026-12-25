"use client";

import Link from "next/link";
import { useI18n } from "@/components/providers/i18n-provider";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

// Symbol and wordmark are drawn from official outlined SVG silhouettes through
// CSS masks, so both follow `currentColor` (light/dark tokens) and artwork
// updates land in public/brand/ without touching this component.
// See public/brand/README.md — artwork is the approved four-piece interlocking
// mark + the final outlined Xirel Furniture wordmark.
const maskBase = {
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
  WebkitMaskPosition: "center",
  maskPosition: "center",
} as const;

const symbolMask = {
  ...maskBase,
  WebkitMaskImage: "url(/brand/xirel-symbol-mono.svg)",
  maskImage: "url(/brand/xirel-symbol-mono.svg)",
  WebkitMaskSize: "contain",
  maskSize: "contain",
} as const;

// Official wordmark lockup: "XIREL" over "F U R N I T U R E" (viewBox 776×190).
const wordmarkMask = {
  ...maskBase,
  WebkitMaskImage: "url(/brand/xirel-wordmark-mono.svg)",
  maskImage: "url(/brand/xirel-wordmark-mono.svg)",
  WebkitMaskSize: "100% 100%",
  maskSize: "100% 100%",
  aspectRatio: "776 / 190",
} as const;

export function Logo({
  className,
  size = "default",
  variant = "horizontal",
  onClick,
}: {
  className?: string;
  size?: "default" | "small" | "large";
  variant?: "horizontal" | "stacked" | "symbol";
  onClick?: () => void;
}) {
  const { dict } = useI18n();
  const isSmall = size === "small";
  const isLarge = size === "large";

  const symbol = (
    <span
      aria-hidden="true"
      className={cn(
        "block shrink-0 bg-current text-fg-primary transition-colors group-hover:text-accent",
        isSmall
          ? "h-7 w-8"
          : isLarge
            ? "h-12 w-14 sm:h-14 sm:w-16"
            : "h-9 w-10 sm:h-10 sm:w-11",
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
        aria-label={`${siteConfig.wordmark} — ${dict.common.homeAria}`}
      >
        {symbol}
      </Link>
    );
  }

  const wordmark = (
    <span
      aria-hidden="true"
      className={cn(
        "block bg-current text-fg-primary transition-colors group-hover:text-accent",
        isSmall
          ? "h-[22px]"
          : isLarge
            ? "h-[44px] sm:h-[52px]"
            : "h-[26px] sm:h-[30px]",
      )}
      style={wordmarkMask}
    />
  );

  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn(
        "group inline-flex leading-none",
        variant === "stacked"
          ? "flex-col items-center gap-2.5"
          : "items-center gap-3 sm:gap-3.5",
        className,
      )}
      aria-label={`${siteConfig.wordmark} — ${dict.common.homeAria}`}
    >
      {symbol}
      {wordmark}
    </Link>
  );
}
