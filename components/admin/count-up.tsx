"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { formatRwf } from "@/lib/utils";

/**
 * Reference motion (C): KPI count-up — runs once when the figure first
 * enters the viewport, ease-out, tabular numerals. Reduced-motion and
 * zero/unchanged values render the final figure immediately.
 */
export function CountUp({
  value,
  format = "int",
  duration = 900,
  locale,
  className,
}: {
  value: number;
  format?: "int" | "rwf";
  duration?: number;
  locale?: Locale;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(() =>
    typeof window === "undefined" || prefersReducedMotion() ? value : 0,
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || value <= 0 || prefersReducedMotion()) {
      setDisplay(value);
      return;
    }

    let frame = 0;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      const t0 = performance.now();
      // Begin near the final figure so the roll reads as a settle, not a load.
      const from = value >= 100 ? Math.round(value * 0.6) : 0;
      const tick = (now: number) => {
        const p = Math.min((now - t0) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        setDisplay(Math.round(from + (value - from) * eased));
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          start();
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [value, duration]);

  const text =
    format === "rwf"
      ? formatRwf(display, true, locale)
      : display.toLocaleString(locale ?? "en");

  return (
    <span ref={ref} className={className ?? "tabular-nums"}>
      {text}
    </span>
  );
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
