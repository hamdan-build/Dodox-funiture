import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { getServerI18n } from "@/lib/i18n/server";

/**
 * Inverted band: the commission invitation, set on the dark accent surface
 * beside one honest photograph. No badge pills, no glass.
 */
export async function AtelierPromo() {
  const { dict } = await getServerI18n();

  const bullets = [
    dict.home.promoBullet1,
    dict.home.promoBullet2,
    dict.home.promoBullet3,
  ];

  return (
    <section className="container-shell py-14 sm:py-16 lg:py-20">
      <div className="grid overflow-hidden bg-olive lg:grid-cols-2">
        <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-16">
          <h2 className="max-w-md font-display text-[32px] font-semibold leading-[1.04] tracking-[-0.02em] text-cream sm:text-[42px] lg:text-[48px]">
            {dict.home.promoTitle}
          </h2>
          <p className="mt-5 max-w-md text-[14px] leading-relaxed text-cream/80">
            {dict.home.promoDescription}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/custom-atelier" className={buttonStyles({ size: "md" })}>
              {dict.home.promoPrimaryCta}
              <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-1 py-2.5 text-[13px] text-cream/80 transition-colors duration-150 ease-out hover:text-cream"
            >
              {dict.home.promoSecondaryCta}
              <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-9 grid gap-2 border-t border-cream/20 pt-5 text-[13px] text-cream/75 sm:grid-cols-3">
            {bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="relative min-h-[260px] lg:min-h-[460px]">
          <Image
            src="/images/editorial/atelier-promo.jpg"
            alt={dict.home.promoImageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
