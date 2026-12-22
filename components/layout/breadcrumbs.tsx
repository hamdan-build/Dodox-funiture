"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  tone = "light",
  className,
}: {
  items: Crumb[];
  tone?: "light" | "dark";
  className?: string;
}) {
  const { dict } = useI18n();
  const isPhotoDark = tone === "dark";

  return (
    <nav
      aria-label={dict.nav.breadcrumbsAria}
      className={cn(
        "flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-[0.16em]",
        isPhotoDark ? "text-cream/65" : "text-fg-muted",
        className,
      )}
    >
      <Link
        href="/"
        className={cn(
          "transition-colors",
          isPhotoDark ? "hover:text-cream" : "hover:text-fg-primary",
        )}
      >
        {dict.nav.home}
      </Link>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            <ChevronRight
              size={11}
              strokeWidth={1.4}
              aria-hidden="true"
              className="opacity-60"
            />
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className={cn(
                  "transition-colors",
                  isPhotoDark ? "hover:text-cream" : "hover:text-fg-primary",
                )}
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={isPhotoDark ? "text-cream" : "text-fg-primary"}
                aria-current={isLast ? "page" : undefined}
              >
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
