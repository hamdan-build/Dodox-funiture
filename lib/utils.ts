import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  DEFAULT_LOCALE,
  formatCurrencyRwf,
  formatCurrencyRwfShort,
  formatLocalizedDate,
  type Locale,
} from "@/lib/i18n";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRwf(
  value: number,
  withSuffix = true,
  locale: Locale = DEFAULT_LOCALE,
): string {
  return formatCurrencyRwf(value, locale, withSuffix);
}

export function formatRwfShort(
  value: number,
  locale: Locale = DEFAULT_LOCALE,
): string {
  return formatCurrencyRwfShort(value, locale);
}

export function formatDate(
  value: string,
  options?: Intl.DateTimeFormatOptions,
  locale: Locale = DEFAULT_LOCALE,
) {
  return formatLocalizedDate(value, locale, options);
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function truncate(value: string, length = 120) {
  return value.length > length ? `${value.slice(0, length).trimEnd()}…` : value;
}

export function absoluteUrl(path = "") {
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://xirel-furniture.netlify.app"
  ).replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function isDynamicMediaSrc(src: string | undefined | null): boolean {
  if (!src) return false;
  return (
    src.startsWith("/api/media/") ||
    src.startsWith("http://") ||
    src.startsWith("https://")
  );
}

export function toNumber(value: string | null | undefined, fallback: number) {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}
