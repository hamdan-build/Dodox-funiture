import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { ServiceIcon } from "@/components/ui/service-icon";
import { timberSwatches } from "@/data/site";
import { getServerI18n } from "@/lib/i18n/server";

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

  const pills = [
    {
      icon: "tree",
      label: dict.home.craftPill1Label,
      sub: dict.home.craftPill1Sub,
    },
    {
      icon: "hammer",
      label: dict.home.craftPill2Label,
      sub: dict.home.craftPill2Sub,
    },
    {
      icon: "shield",
      label: dict.home.craftPill3Label,
      sub: dict.home.craftPill3Sub,
    },
  ];

  return (
    <section className="border-t border-border-default/70 bg-bg-app py-16 sm:py-20 lg:py-24">
      <div className="container-shell">
        <SectionHeading
          eyebrow={dict.home.craftEyebrow}
          title={dict.home.craftTitle}
          description={dict.home.craftDescription}
        />

        <div className="mt-9 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col border border-border-default bg-bg-card p-3 sm:p-4">
            <div className="relative aspect-[16/11] w-full overflow-hidden">
              <Image
                src="/images/atelier/drafting.jpg"
                alt={dict.home.craftImageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
              <div className="absolute bottom-0 left-0 bg-espresso/85 px-4 py-2.5 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-[0.18em] text-cream/85">
                  {dict.home.craftImageBadge}
                </p>
              </div>
            </div>

            <div className="px-1 pb-1 pt-6">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-xl text-fg-primary">
                  {dict.home.craftTimberHeading}
                </h3>
                <span className="hidden text-[11px] uppercase tracking-[0.14em] text-fg-muted sm:block">
                  {dict.home.craftSwatchLibrary}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {timberSwatches.map((swatch) => (
                  <div
                    key={swatch.name}
                    className="border border-border-default bg-bg-app/70 p-2.5 text-center"
                  >
                    <span
                      className="mx-auto block h-7 w-7 rounded-full border border-border-strong"
                      style={{ backgroundColor: swatch.hex }}
                      aria-hidden="true"
                    />
                    <p className="mt-2 text-[11px] font-medium uppercase leading-tight tracking-[0.08em] text-fg-primary">
                      {swatch.name}
                    </p>
                    <p className="mt-0.5 text-[11px] uppercase tracking-[0.06em] text-fg-muted">
                      {swatch.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="border border-border-default bg-bg-card p-5 sm:p-6">
              <h3 className="font-display text-2xl text-fg-primary">
                {dict.home.craftWorkflowHeading}
              </h3>
              <ol className="mt-5 space-y-4">
                {steps.map((step) => (
                  <li key={step.step} className="flex gap-3.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent/45 text-[11px] font-medium text-accent">
                      {step.step}
                    </span>
                    <div>
                      <p className="text-[13px] font-medium text-fg-primary">
                        {step.title}
                      </p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-fg-muted">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {pills.map((item) => (
                <div
                  key={item.label}
                  className="border border-border-default bg-bg-card px-2 py-4 text-center"
                >
                  <ServiceIcon
                    name={item.icon}
                    size={17}
                    className="mx-auto text-accent"
                  />
                  <p className="mt-2 text-[11px] font-medium text-fg-primary">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[11px] uppercase leading-tight tracking-[0.08em] text-fg-muted">
                    {item.sub}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Link
                href="/custom-atelier"
                className={buttonStyles({ className: "w-full" })}
              >
                {dict.home.craftRequestCta}
                <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className={buttonStyles({ variant: "light", className: "w-full" })}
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
