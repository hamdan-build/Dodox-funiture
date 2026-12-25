import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { siteConfig } from "@/data/site";
import { getServerI18n } from "@/lib/i18n/server";

/**
 * Reference membership band: full-bleed photograph with the visit invitation
 * anchored right — heading, copy, CTA, and the real contact facts kept as a
 * compact index beneath it.
 */
export async function Showroom() {
  const { dict } = await getServerI18n();
  const { contact } = siteConfig;

  const facts = [
    { label: dict.home.showroomAddressLabel, value: contact.showroomAddress },
    { label: dict.home.showroomHoursLabel, value: contact.showroomHours },
    { label: dict.home.showroomPhoneLabel, value: contact.phone },
    { label: dict.home.showroomEmailLabel, value: contact.email },
  ];

  return (
    <section className="relative isolate flex min-h-[560px] items-center overflow-hidden bg-espresso py-16 lg:min-h-[640px]">
      <Image
        src="/images/editorial/gallery-sofa.jpg"
        alt={dict.home.showroomTitle}
        fill
        sizes="100vw"
        className="-z-10 object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-espresso/90 via-espresso/55 to-espresso/85 lg:from-espresso/40 lg:via-espresso/45 lg:to-espresso/90"
      />

      <div className="container-shell w-full">
        <div className="ml-auto max-w-xl data-reveal text-right">
          <h2 className="font-display text-[34px] font-semibold leading-[1.05] tracking-[-0.025em] text-cream sm:text-[44px] lg:text-[50px]">
            {dict.home.showroomTitle}
          </h2>
          <p className="ml-auto mt-5 max-w-md text-[14px] leading-relaxed text-cream/85">
            {dict.home.showroomDescription}
          </p>
          <div className="mt-8 flex justify-end">
            <Link
              href="/contact"
              className={buttonStyles({
                size: "lg",
                className: "border-cream bg-cream text-espresso hover:border-cream hover:bg-white hover:text-espresso",
              })}
            >
              {dict.home.showroomCta}
              <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-cream/25 pt-6 text-left sm:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-cream/55">
                  {fact.label}
                </dt>
                <dd className="mt-1.5 text-[13px] leading-snug text-cream/90">
                  {fact.label === dict.home.showroomEmailLabel ? (
                    <a
                      href={`mailto:${contact.email}`}
                      className="transition-colors duration-150 ease-out hover:text-cream"
                    >
                      {fact.value}
                    </a>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
