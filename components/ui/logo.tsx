"use client";

import Link from "next/link";
import { useI18n } from "@/components/providers/i18n-provider";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  size = "default",
  onClick,
}: {
  className?: string;
  size?: "default" | "small";
  onClick?: () => void;
}) {
  const { dict } = useI18n();

  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn(
        "group inline-flex flex-col items-start leading-none",
        className,
      )}
      aria-label={dict.common.homeAria}
    >
      <span
        className={cn(
          "font-display font-medium tracking-[0.22em] text-fg-primary transition-colors group-hover:text-accent",
          size === "small" ? "text-[19px]" : "text-[24px] sm:text-[28px]",
        )}
      >
        {siteConfig.wordmark}
      </span>
      <span
        className={cn(
          "mt-1 pl-[2px] font-sans uppercase tracking-[0.34em] text-fg-muted",
          size === "small" ? "text-[6px]" : "text-[7px] sm:text-[8px]",
        )}
      >
        {dict.common.brandSubtitle}
      </span>
    </Link>
  );
}
