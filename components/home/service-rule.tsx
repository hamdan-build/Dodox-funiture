import { getServerI18n } from "@/lib/i18n/server";

/**
 * One ruled line of the three facts the business actually commits to —
 * reused verbatim from the announcement bar so the claim cannot drift.
 */
export async function ServiceRule() {
  const { dict } = await getServerI18n();

  const facts = [
    dict.nav.announcement1,
    dict.nav.announcement2,
    dict.nav.announcement3,
  ];

  return (
    <section aria-label="Service facts" className="border-b border-border-default bg-bg-app">
      <div className="container-shell flex flex-col gap-2 py-3.5 text-[12px] text-fg-secondary sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:py-3">
        {facts.map((fact, index) => (
          <span
            key={fact}
            className={
              index === 0
                ? "sm:border-none"
                : "border-t border-border-default pt-2 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0"
            }
          >
            {fact}
          </span>
        ))}
      </div>
    </section>
  );
}
