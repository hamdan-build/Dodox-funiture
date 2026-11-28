"use client";

import Link from "next/link";
import { useI18n } from "@/components/providers/i18n-provider";

export function AnnouncementBar() {
  const { dict } = useI18n();

  return (
    <div className="border-b border-white/10 bg-bg-sidebar text-cream">
      <div className="container-shell flex min-h-9 items-center justify-between gap-4 py-1.5 text-[10px] uppercase tracking-[0.18em]">
        <p className="truncate text-cream/90">{dict.nav.announcement1}</p>
        <div className="hidden items-center gap-6 text-cream/75 md:flex">
          <span>{dict.nav.announcement2}</span>
          <span className="h-3 w-px bg-cream/20" aria-hidden="true" />
          <span>{dict.nav.announcement3}</span>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <Link
            href="/custom-atelier"
            className="text-cream/85 transition-colors hover:text-cream"
          >
            {dict.nav.atelierLink}
          </Link>
          <span className="h-3 w-px bg-cream/20" aria-hidden="true" />
          <Link
            href="/contact"
            className="text-cream/85 transition-colors hover:text-cream"
          >
            {dict.nav.showroomLink}
          </Link>
        </div>
      </div>
    </div>
  );
}
