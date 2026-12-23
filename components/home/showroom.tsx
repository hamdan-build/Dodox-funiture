import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { siteConfig } from "@/data/site";
import { getServerI18n } from "@/lib/i18n/server";

/**
 * Showroom block: the real contact facts, set as an editorial index —
 * address, hours, phone — with one action.
 */
export async function Showroom() {
  const { dict } = await getServerI18n();
  const { contact } = siteConfig;

  const facts = [
    { label: dict.home.showroomAddressLabel, value: contact.showroomAddress },
    { label: dict.home.showroomHoursLabel, value: contact.showroomHours },
    { label: dict.home.showroomPhoneLabel, value: contact.phone },
  ];

  return (
    <section className="border-t border-border-default py-14 sm:py-16 lg:py-20">
      <div className="container-shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <h2 className="display-title">{dict.home.showroomTitle}</h2>
          <p className="mt-4 max-w-md text-[14px] leading-relaxed text-fg-muted">
            {dict.home.showroomDescription}
          </p>
          <Link href="/contact" className={buttonStyles({ className: "mt-7" })}>
            {dict.home.showroomCta}
            <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <dl className="divide-y divide-border-default border-y border-border-default">
          {facts.map((fact) => (
            <div
              key={fact.label}
              className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:gap-8"
            >
              <dt className="w-32 shrink-0 text-[12px] text-fg-muted">
                {fact.label}
              </dt>
              <dd className="font-display text-[18px] font-semibold leading-snug tracking-[-0.01em] text-fg-primary sm:text-[21px]">
                {fact.value}
              </dd>
            </div>
          ))}
          <div className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:gap-8">
            <dt className="w-32 shrink-0 text-[12px] text-fg-muted">
              {dict.home.showroomEmailLabel}
            </dt>
            <dd className="font-display text-[18px] font-semibold leading-snug tracking-[-0.01em] text-fg-primary sm:text-[21px]">
              <a
                href={`mailto:${contact.email}`}
                className="transition-colors duration-150 ease-out hover:text-accent"
              >
                {contact.email}
              </a>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
