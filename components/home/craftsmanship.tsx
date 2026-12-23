import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { timberSwatches } from "@/data/site";
import { getServerI18n } from "@/lib/i18n/server";

/**
 * Materials & method: one photograph, a ruled workflow index, the timber
 * library, and the three standing facts — proximity and rules instead of
 * a field of bordered cards.
 */
export async function Craftsmanship() {
  const { dict } = await getServerI18n();

  const steps = [
    {
      step: "01",
      title: dict.home.craftStep1Title,
      description: dict.home.craftStep1Desc,
    },
    {
      step: "02",
      title: dict.home.craftStep2Title,
      description: dict.home.craftStep2Desc,
    },
    {
      step: "03",
      title: dict.home.craftStep3Title,
      description: dict.home.craftStep3Desc,
    },
  ];

  const facts = [
    { label: dict.home.craftPill1Label, sub: dict.home.craftPill1Sub },
    { label: dict.home.craftPill2Label, sub: dict.home.craftPill2Sub },
    { label: dict.home.craftPill3Label, sub: dict.home.craftPill3Sub },
  ];

  return (
    <section className="border-t border-border-default py-14 sm:py-16 lg:py-20">
      <div className="container-shell">
        <SectionHeading
          title={dict.home.craftTitle}
          description={dict.home.craftDescription}
        />

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <div className="relative aspect-[16/11] w-full overflow-hidden bg-bg-raised">
              <Image
                src="/images/atelier/drafting.jpg"
                alt={dict.home.craftImageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            </div>

            <div className="mt-6 border-t border-border-default pt-5">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[14px] font-medium text-fg-primary">
                  {dict.home.craftTimberHeading}
                </h3>
                <span className="hidden text-[12px] text-fg-muted sm:block">
                  {dict.home.craftSwatchLibrary}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
                {timberSwatches.map((swatch) => (
                  <div key={swatch.name} className="flex items-center gap-2.5">
                    <span
                      className="h-6 w-6 shrink-0 rounded-full border border-border-strong"
                      style={{ backgroundColor: swatch.hex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-fg-primary">
                        {swatch.name}
                      </p>
                      <p className="truncate text-[12px] text-fg-muted">
                        {swatch.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-[14px] font-medium text-fg-primary">
              {dict.home.craftWorkflowHeading}
            </h3>
            <ol className="mt-5 divide-y divide-border-default border-y border-border-default">
              {steps.map((step) => (
                <li key={step.step} className="flex gap-5 py-4.5">
                  <span className="mt-0.5 w-6 shrink-0 text-[12px] font-medium text-accent tabular-nums">
                    {step.step}
                  </span>
                  <div>
                    <p className="text-[14px] font-medium text-fg-primary">
                      {step.title}
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <dl className="mt-6 grid grid-cols-3 gap-4">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="font-display text-[18px] font-semibold tracking-[-0.01em] text-fg-primary">
                    {fact.label}
                  </dt>
                  <dd className="mt-0.5 text-[12px] leading-snug text-fg-muted">
                    {fact.sub}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/custom-atelier" className={buttonStyles({ className: "sm:flex-1" })}>
                {dict.home.craftRequestCta}
                <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className={buttonStyles({
                  variant: "outline",
                  className: "sm:flex-1",
                })}
              >
                {dict.home.craftVisitCta}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
