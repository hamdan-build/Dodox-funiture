import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { getServerI18n } from "@/lib/i18n/server";

/**
 * Reference hero: full-bleed photograph, a staged entrance (image → mega
 * wordmark → product cluster), and a carefully positioned bottom-left stack —
 * tag, headline, copy, CTAs. The mega wordmark is decorative; the h1 carries
 * the real page headline. Reduced-motion renders the final frame (globals).
 */
export async function Hero() {
  const { dict } = await getServerI18n();

  return (
    <section className="relative isolate -mt-16 flex min-h-[620px] flex-col overflow-hidden bg-espresso sm:min-h-[680px] lg:min-h-[760px]">
      <Image
        src="/images/hero/hero-living-room.jpg"
        alt={dict.home.heroImageAlt}
        fill
        priority
        sizes="100vw"
        className="-z-20 animate-fade-in object-cover object-center"
        style={{ animationDuration: "0.7s" }}
      />
      {/* Top wash keeps the transparent header legible; bottom wash holds copy. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-espresso/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso/85 via-espresso/30 to-espresso/10"
      />

      {/* Mega wordmark — brand moment across the photograph, decorative. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[110px] z-0 flex justify-center overflow-hidden px-4"
      >
        <span
          className="animate-fade-up font-display text-[min(19vw,120px)] font-semibold leading-none tracking-[-0.03em] text-cream/90 sm:text-[min(15vw,230px)]"
          style={{ animationDelay: "0.12s", fontStretch: "114%" }}
        >
          XIREL
        </span>
      </div>

      <div className="relative z-10 mt-auto flex w-full items-end pb-12 pt-24 sm:pb-14 sm:pt-40 lg:pb-16">
        <div className="container-shell w-full">
          <div className="max-w-2xl">
            <span
              className="animate-fade-up inline-flex items-center rounded-full border border-cream/35 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-cream/85"
              style={{ animationDelay: "0.3s" }}
            >
              {dict.home.heroMeta}
            </span>
            <h1
              className="animate-fade-up mt-5 font-display text-[42px] font-semibold leading-[1.0] tracking-[-0.03em] text-cream sm:text-[60px] lg:text-[72px]"
              style={{ animationDelay: "0.42s", fontStretch: "112%" }}
            >
              {dict.home.heroTitle1}
              <br />
              {dict.home.heroTitleEmphasis}
            </h1>
            <p
              className="animate-fade-up mt-5 max-w-xl text-[14px] leading-relaxed text-cream/85 sm:text-[15px]"
              style={{ animationDelay: "0.54s" }}
            >
              {dict.home.heroDescription}
            </p>
            <div
              className="animate-fade-up mt-7 flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ animationDelay: "0.66s" }}
            >
              <Link href="/shop" className={buttonStyles({ size: "lg" })}>
                {dict.home.heroExploreCta}
                <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                href="/custom-atelier"
                className={buttonStyles({
                  variant: "outline",
                  size: "lg",
                  className: "border-cream/50 bg-transparent text-cream hover:border-cream hover:bg-cream hover:text-espresso",
                })}
              >
                {dict.home.heroAtelierCta}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
