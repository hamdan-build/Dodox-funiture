import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Ruler, SwatchBook, Truck } from "lucide-react";
import { CustomAtelierForm } from "@/components/forms/custom-atelier-form";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ServiceStrip } from "@/components/layout/service-strip";
import { Accordion } from "@/components/ui/accordion";
import { buttonStyles } from "@/components/ui/button";
import { siteConfig, timberSwatches, whatsappLink } from "@/data/site";
import { interpolate } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.pages.atelierBreadcrumb,
    description: dict.pages.atelierHeroDesc,
    path: "/custom-atelier",
    image: "/images/atelier/drafting.jpg",
    keywords: [
      "bespoke furniture Kigali",
      "custom sofa Rwanda",
      "custom dining table",
      "furniture commission",
    ],
  });
}

export default async function CustomAtelierPage() {
  const { dict } = await getServerI18n();
  const p = dict.pages;

  const principles = [
    {
      icon: Ruler,
      title: p.atelierP1Title,
      description: p.atelierP1Desc,
    },
    {
      icon: SwatchBook,
      title: p.atelierP2Title,
      description: p.atelierP2Desc,
    },
    {
      icon: Truck,
      title: p.atelierP3Title,
      description: p.atelierP3Desc,
    },
  ];

  const stages = [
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

  return (
    <>
      <section className="relative isolate flex min-h-[420px] items-end overflow-hidden bg-espresso sm:min-h-[500px]">
        <Image
          src="/images/atelier/drafting.jpg"
          alt={dict.home.craftImageAlt}
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso/92 via-espresso/55 to-espresso/20" />
        <div className="container-shell w-full pb-10 pt-24 sm:pb-14">
          <Breadcrumbs
            items={[{ label: p.atelierBreadcrumb }]}
            tone="dark"
            className="mb-6"
          />
          <p className="text-[11px] uppercase tracking-[0.24em] text-cream/70">
            {p.atelierHeroEyebrow}
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-[38px] leading-[1.02] text-cream sm:text-[56px]">
            {p.atelierHeroTitle1} <em className="italic">{p.atelierHeroTitleEm}</em>{" "}
            {p.atelierHeroTitle2}
          </h1>
          <p className="mt-4 max-w-xl text-[13px] leading-relaxed text-cream/75 sm:text-[14px]">
            {p.atelierHeroDesc}
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link href="#brief" className={buttonStyles()}>
              {p.atelierStartCta}
              <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center border border-cream/35 px-6 text-[11px] uppercase tracking-[0.16em] text-cream transition-colors hover:bg-cream hover:text-espresso"
            >
              {p.atelierWhatsappCta}
            </a>
          </div>
        </div>
      </section>

      <section className="container-shell py-14 sm:py-16 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <div>
            <p className="eyebrow">{p.atelierProcessEyebrow}</p>
            <h2 className="mt-2 display-title">{p.atelierProcessTitle}</h2>
            <p className="mt-4 max-w-lg text-[13.5px] leading-[1.85] text-fg-secondary">
              {p.atelierProcessP1}
            </p>
            <p className="mt-3 max-w-lg text-[13.5px] leading-[1.85] text-fg-secondary">
              {p.atelierProcessP2}
            </p>

            <div className="mt-7 space-y-4">
              {principles.map((principle) => (
                <div key={principle.title} className="flex gap-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-border-default text-accent">
                    <principle.icon
                      size={15}
                      strokeWidth={1.4}
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="text-[13px] font-medium text-fg-primary">
                      {principle.title}
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-fg-muted">
                      {principle.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 border border-border-default bg-bg-card p-4">
              <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {p.atelierTimberLibrary}
              </p>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {timberSwatches.map((swatch) => (
                  <div key={swatch.name} className="text-center">
                    <span
                      className="mx-auto block h-8 w-8 rounded-full border border-border-strong/20"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <p className="mt-2 text-[11px] uppercase leading-tight tracking-[0.06em] text-fg-primary">
                      {swatch.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div id="brief" className="scroll-mt-28">
            <CustomAtelierForm />
          </div>
        </div>
      </section>

      <section className="border-y border-border-default bg-bg-subtle/40 py-14 sm:py-16">
        <div className="container-shell grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="eyebrow">{p.atelierStagesEyebrow}</p>
            <h2 className="mt-2 display-title">{p.atelierStagesTitle}</h2>
            <div className="mt-6 space-y-4">
              {stages.map((step) => (
                <div
                  key={step.step}
                  className="flex gap-4 border border-border-default bg-bg-card p-4"
                >
                  <span className="font-display text-3xl leading-none text-fg-subtle">
                    {step.step}
                  </span>
                  <div>
                    <p className="text-[12.5px] font-medium text-fg-primary">
                      {step.title}
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-fg-muted">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow">{p.atelierFaqEyebrow}</p>
            <h2 className="mt-2 display-title">{p.atelierFaqTitle}</h2>
            <Accordion
              className="mt-5"
              items={[
                {
                  title: p.atelierFaq1Q,
                  defaultOpen: true,
                  content: p.atelierFaq1A,
                },
                {
                  title: p.atelierFaq2Q,
                  content: p.atelierFaq2A,
                },
                {
                  title: p.atelierFaq3Q,
                  content: p.atelierFaq3A,
                },
                {
                  title: p.atelierFaq4Q,
                  content: p.atelierFaq4A,
                },
              ]}
            />
            <div className="mt-5 border border-border-default bg-bg-card p-4 text-[11px] leading-relaxed text-fg-muted">
              {p.atelierPreferTalk}{" "}
              <a
                href={siteConfig.contact.phoneHref}
                className="text-fg-primary underline decoration-border-default underline-offset-4 hover:text-accent"
              >
                {siteConfig.contact.phone}
              </a>{" "}
              {interpolate(p.atelierOrVisit, {
                address: siteConfig.contact.showroomAddress,
              })}
            </div>
          </div>
        </div>
      </section>

      <ServiceStrip />
    </>
  );
}
