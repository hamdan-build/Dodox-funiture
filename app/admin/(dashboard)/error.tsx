"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/components/providers/i18n-provider";
import { buttonStyles } from "@/components/ui/button";

// Admin error boundary: stays inside the dashboard shell (sidebar + top bar
// remain usable), logs the error, and offers recovery — retry the segment or
// return to the dashboard. Mirrors the storefront @app/error.tsx contract.
export default function AdminErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { dict } = useI18n();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg py-16 text-center" role="alert">
      <p className="eyebrow">{dict.pages.errorEyebrow}</p>
      <h1 className="mt-3 font-display text-3xl leading-tight text-fg-primary">
        {dict.pages.errorTitle}
      </h1>
      <p className="mt-3 text-[13px] leading-relaxed text-fg-muted">
        {dict.pages.errorDesc}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <button type="button" onClick={reset} className={buttonStyles()}>
          {dict.common.tryAgain}
        </button>
        <Link href="/admin" className={buttonStyles({ variant: "light" })}>
          {dict.admin.shell.nav.dashboard}
        </Link>
      </div>
    </div>
  );
}
