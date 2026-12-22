"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/components/providers/i18n-provider";
import { buttonStyles } from "@/components/ui/button";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { dict } = useI18n();
  const p = dict.pages;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-shell py-20 text-center">
      <p className="eyebrow">{p.errorEyebrow}</p>
      <h1 className="mx-auto mt-3 max-w-xl display-title">{p.errorTitle}</h1>
      <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-fg-muted">
        {p.errorDesc}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <button type="button" onClick={reset} className={buttonStyles()}>
          {dict.common.tryAgain}
        </button>
        <Link href="/" className={buttonStyles({ variant: "light" })}>
          {dict.common.returnHome}
        </Link>
      </div>
    </div>
  );
}
