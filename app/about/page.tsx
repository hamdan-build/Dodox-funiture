import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf, Ruler, ShieldCheck, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ServiceStrip } from "@/components/layout/service-strip";
import { buttonStyles } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteConfig, timberSwatches } from "@/data/site";
import { interpolate } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.pages.aboutBreadcrumb,
    description: dict.pages.aboutIntro,
    path: "/about",
    image: "/images/rooms/living-room.jpg",
  });
}

export default async function AboutPage() {
  const { dict } = await getServerI18n();
  const p = dict.pages;

  const principles = [
    {
      icon: Ruler,
      title: p.aboutP1Title,
      description: p.aboutP1Desc,
    },
    {
      icon: Leaf,
      title: p.aboutP2Title,
      description: p.aboutP2Desc,
    },
    {
      icon: ShieldCheck,
      title: p.aboutP3Title,
      description: p.aboutP3Desc,
    },
    {
      icon: Sparkles,
      title: p.aboutP4Title,
      description: p.aboutP4Desc,
    },
  ];

  const wgCards = [
    [p.aboutWg1Title, p.aboutWg1Copy],
    [p.aboutWg2Title, p.aboutWg2Copy],
    [p.aboutWg3Title, p.aboutWg3Copy],
    [p.aboutWg4Title, p.aboutWg4Copy],
  ] as const;

  return (
    <>
      <div className="container-shell pt-5">
        <Breadcrumbs items={[{ label: p.aboutBreadcrumb }]} />
      </div>

      <section className="container-shell pb-10 pt-6 sm:pt-10">
        <div className="grid items-end gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <p className="eyebrow">{p.aboutEyebrow}</p>
            <h1 className="mt-3 max-w-2xl display-title-lg">{p.aboutTitle}</h1>
            <p className="mt-5 max-w-xl text-[14px] leading-[1.85] text-fg-secondary">
              {p.aboutIntro}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href="/shop" className={buttonStyles()}>
                {p.aboutExploreCta}
                <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className={buttonStyles({ variant: "light" })}
              >
                {p.aboutVisitCta}
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-bg-subtle">
            <Image
              src="/images/rooms/living-room.jpg"
              alt={dict.home.heroImageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="border-y border-border-default bg-bg-subtle/40 py-14 sm:py-16 lg:py-20">
        <div className="container-shell grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <p className="eyebrow">{p.aboutStoryEyebrow}</p>
            <h2 className="mt-2 display-title">{p.aboutStoryTitle}</h2>
            <div className="prose-editorial mt-5">
              <p>{p.aboutStoryP1}</p>
              <p>{p.aboutStoryP2}</p>
              <p>{p.aboutStoryP3}</p>
            </div>
            <p className="mt-6 border-l border-accent/40 pl-4 text-[11.5px] leading-relaxed text-fg-muted">
              <strong className="font-medium text-fg-primary">
                {p.aboutDemoStrong}
              </strong>{" "}
              {p.aboutDemoBody}
            </p>
          </div>

          <div className="space-y-4">
            <div className="relative aspect-[4/3] overflow-hidden bg-bg-subtle">
              <Image
                src="/images/atelier/drafting.jpg"
                alt={dict.home.craftImageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="relative aspect-square overflow-hidden bg-bg-subtle">
                <Image
                  src="/images/products/imanzi-fabric.jpg"
                  alt="Sand bouclé upholstery"
                  fill
                  sizes="(max-width: 1024px) 45vw, 22vw"
                  className="object-cover"
                />
              </div>
              <div className="border border-border-default bg-bg-card p-4">
                <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  {p.aboutMaterialLibrary}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {timberSwatches.map((swatch) => (
                    <div key={swatch.name}>
                      <span
                        className="block h-6 w-full border border-border-strong/20"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <p className="mt-1 text-[11px] uppercase tracking-[0.06em] text-fg-secondary">
                        {swatch.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-shell py-14 sm:py-16 lg:py-20">
        <SectionHeading
          eyebrow={p.aboutPrinciplesEyebrow}
          title={p.aboutPrinciplesTitle}
          align="center"
        />
        <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {principles.map((principle) => (
            <div
              key={principle.title}
              className="border border-border-default bg-bg-card p-5"
            >
              <span className="flex h-9 w-9 items-center justify-center border border-border-default text-accent">
                <principle.icon
                  size={15}
                  strokeWidth={1.4}
                  aria-hidden="true"
                />
              </span>
              <h3 className="mt-4 font-display text-xl leading-tight text-fg-primary">
                {principle.title}
              </h3>
              <p className="mt-2 text-[11.5px] leading-relaxed text-fg-muted">
                {principle.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="white-glove"
        className="scroll-mt-24 border-y border-border-default bg-olive py-14 text-cream sm:py-16"
      >
        <div className="container-shell grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-14">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-cream/65">
              {p.aboutWgEyebrow}
            </p>
            <h2 className="mt-3 font-display text-[32px] leading-tight text-cream sm:text-[40px]">
              {p.aboutWgTitle}
            </h2>
            <p className="mt-4 max-w-lg text-[13px] leading-relaxed text-cream/75">
              {p.aboutWgDesc}
            </p>
            <p className="mt-3 max-w-lg text-[11px] leading-relaxed text-cream/50">
              {p.aboutWgNote}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {wgCards.map(([title, copy]) => (
              <div
                key={title}
                className="border border-cream/20 bg-cream/5 p-4 backdrop-blur-sm"
              >
                <p className="text-[11.5px] font-medium text-cream">{title}</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-cream/65">
                  {copy}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="warranty"
        className="container-shell scroll-mt-24 py-14 sm:py-16"
      >
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <p className="eyebrow">{p.aboutWarrantyEyebrow}</p>
            <h2 className="mt-2 display-title">{p.aboutWarrantyTitle}</h2>
            <p className="mt-4 max-w-md text-[13px] leading-relaxed text-fg-secondary">
              {p.aboutWarrantyDesc}
            </p>
          </div>
          <div className="border border-border-default bg-bg-card p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-fg-muted">
              {p.aboutCommitmentsLabel}
            </p>
            <ul className="mt-3 space-y-3 text-[12px] leading-relaxed text-fg-secondary">
              <li className="border-b border-border-subtle pb-3">
                <span className="font-medium text-fg-primary">
                  {p.aboutCommit1Title}
                </span>{" "}
                — {p.aboutCommit1Body}
              </li>
              <li className="border-b border-border-subtle pb-3">
                <span className="font-medium text-fg-primary">
                  {p.aboutCommit2Title}
                </span>{" "}
                — {p.aboutCommit2Body}
              </li>
              <li>
                <span className="font-medium text-fg-primary">
                  {p.aboutCommit3Title}
                </span>{" "}
                — {p.aboutCommit3Body}
              </li>
            </ul>
            <p className="mt-4 text-[11px] leading-relaxed text-fg-muted">
              {p.aboutCommitDisclaimer}
            </p>
          </div>
        </div>
      </section>

      <section className="container-shell pb-16">
        <div className="flex flex-col items-center gap-4 border border-border-default bg-bg-subtle/60 px-6 py-10 text-center">
          <p className="eyebrow">{p.aboutMeetEyebrow}</p>
          <h2 className="max-w-xl display-title">{p.aboutMeetTitle}</h2>
          <p className="max-w-lg text-[12.5px] leading-relaxed text-fg-muted">
            {interpolate(p.aboutMeetDesc, {
              address: siteConfig.contact.showroomAddress,
            })}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link href="/contact" className={buttonStyles()}>
              {p.aboutArrangeVisit}
            </Link>
            <Link
              href="/custom-atelier"
              className={buttonStyles({ variant: "light" })}
            >
              {p.aboutBeginCommission}
            </Link>
          </div>
        </div>
      </section>

      <ServiceStrip />
    </>
  );
}
