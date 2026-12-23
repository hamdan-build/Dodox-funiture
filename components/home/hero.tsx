import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { getServerI18n } from "@/lib/i18n/server";

export async function Hero() {
  const { dict } = await getServerI18n();

  return (
    <section className="relative isolate flex min-h-[560px] flex-col overflow-hidden bg-espresso sm:min-h-[640px] lg:min-h-[720px]">
      <Image
        src="/images/hero/hero-living-room.jpg"
        alt={dict.home.heroImageAlt}
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover object-center"
      />
      {/* Single bottom-up wash: the photograph stays present, copy stays readable. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso/90 via-espresso/45 to-espresso/15" />

      <div className="container-shell flex flex-1 items-end pb-14 pt-28 sm:pb-16 lg:pb-20">
        <div className="max-w-3xl text-cream animate-fade-up">
          <p className="text-[12px] font-medium text-cream/75">
            {dict.home.heroMeta}
          </p>
          <h1 className="mt-4 font-display text-[40px] font-semibold leading-[1.02] tracking-[-0.025em] text-cream sm:text-[56px] lg:text-[76px]">
            {dict.home.heroTitle1}
            <br />
            {dict.home.heroTitleEmphasis}
          </h1>
          <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-cream/85 sm:text-[16px]">
            {dict.home.heroDescription}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/shop" className={buttonStyles({ size: "lg" })}>
              {dict.home.heroExploreCta}
              <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <Link
              href="/custom-atelier"
              className={buttonStyles({
                variant: "outline",
                size: "lg",
                className:
                  "border-cream/50 bg-transparent text-cream hover:border-cream hover:bg-cream hover:text-espresso",
              })}
            >
              {dict.home.heroAtelierCta}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
