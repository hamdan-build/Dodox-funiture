import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Asterisk } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { GlassButton } from "@/components/liquid-glass";
import { getServerI18n } from "@/lib/i18n/server";

export async function Hero() {
  const { dict } = await getServerI18n();

  const features = [
    {
      title: dict.nav.serviceWhiteGloveTitle,
      description: dict.nav.serviceWhiteGloveDesc,
    },
    {
      title: dict.nav.serviceKilnTitle,
      description: dict.nav.serviceKilnDesc,
    },
    {
      title: dict.nav.serviceBespokeTitle,
      description: dict.nav.serviceBespokeDesc,
    },
    {
      title: dict.nav.serviceConciergeTitle,
      description: dict.nav.serviceConciergeDesc,
    },
  ];

  return (
    <section className="relative isolate flex min-h-[600px] flex-col overflow-hidden bg-espresso sm:min-h-[680px] lg:min-h-[730px]">
      <Image
        src="/images/hero/hero-living-room.jpg"
        alt={dict.home.heroImageAlt}
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover object-center"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-espresso/92 via-espresso/58 to-espresso/12" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso/80 via-transparent to-espresso/25" />

      <div className="container-shell flex flex-1 items-center py-14 sm:py-16 lg:py-20">
        <div className="max-w-2xl text-cream animate-fade-up">
          <p className="inline-flex items-center gap-2 border border-cream/25 bg-cream/5 px-3 py-1.5 text-[11px] uppercase tracking-[0.22em] text-cream/90 backdrop-blur-sm">
            <Asterisk
              size={11}
              strokeWidth={1.5}
              className="text-fg-sidebar-accent"
              aria-hidden="true"
            />
            {dict.home.heroBadge}
          </p>
          <h1 className="mt-6 font-display text-[38px] leading-[1.02] tracking-[-0.02em] text-cream sm:text-[54px] lg:text-[68px]">
            {dict.home.heroTitle1}
            <br className="hidden sm:block" />{" "}
            <em className="font-normal italic">{dict.home.heroTitleEmphasis}</em>{" "}
            {dict.home.heroTitle2}
          </h1>
          <p className="mt-5 max-w-lg text-[13px] leading-relaxed text-cream/80 sm:text-[15px]">
            {dict.home.heroDescription}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/shop" className={buttonStyles({ size: "lg" })}>
              {dict.home.heroExploreCta}
              <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            {/* Liquid Glass pilot (Phase 4): the over-image secondary CTA.
                WebGL-off / reduced motion falls back to the component's own
                CSS glass (white/60 + blur) — no extra guards here. */}
            <GlassButton
              asChild
              size="lg"
              tint={0.55}
              className="!focus-visible:ring-focus-ring"
            >
              <Link
                href="/custom-atelier"
                className="!text-[11px] font-medium uppercase tracking-[0.18em]"
              >
                {dict.home.heroAtelierCta}
              </Link>
            </GlassButton>
          </div>
        </div>
      </div>

      <div className="relative border-t border-cream/15 bg-gradient-to-t from-espresso/85 to-espresso/25">
        <div className="container-shell grid grid-cols-2 gap-x-6 gap-y-5 py-6 sm:py-7 lg:grid-cols-4 lg:gap-8">
          {features.map((feature) => (
            <div key={feature.title} className="border-l border-cream/20 pl-4">
              <p className="text-[12px] font-medium text-cream">
                {feature.title}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-cream/70">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
