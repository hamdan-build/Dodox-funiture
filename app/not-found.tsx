import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { getServerI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { dict } = await getServerI18n();
  const p = dict.pages;

  return (
    <div className="container-shell py-16 sm:py-24">
      <h1 className="sr-only">{p.notFoundSrTitle}</h1>
      <EmptyState
        icon={<Compass size={22} strokeWidth={1.3} aria-hidden="true" />}
        title={p.notFoundTitle}
        description={p.notFoundDesc}
        action={p.notFoundExplore}
        actionHref="/shop"
        secondary={
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/"
              className="text-[10px] uppercase tracking-[0.14em] text-accent underline decoration-border-default underline-offset-4"
            >
              {dict.common.returnHome}
            </Link>
            <Link
              href="/contact"
              className="text-[10px] uppercase tracking-[0.14em] text-accent underline decoration-border-default underline-offset-4"
            >
              {p.notFoundAskConcierge}
            </Link>
          </div>
        }
      />
      <div className="mx-auto mt-8 max-w-md text-center">
        <Link
          href="/custom-atelier"
          className={buttonStyles({ variant: "light" })}
        >
          {p.notFoundCommission}
        </Link>
      </div>
    </div>
  );
}
