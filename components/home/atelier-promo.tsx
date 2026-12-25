import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { Price } from "@/components/ui/price";
import { getServerI18n } from "@/lib/i18n/server";
import { getFeaturedProductsFromDb } from "@/lib/server/services/catalogue.service";
import { isDynamicMediaSrc } from "@/lib/utils";

/**
 * Reference dark promo band: full-bleed near-black section in three panels —
 * a light product plate, the centre statement (outlined pill, display line,
 * CTA, real process bullets), and a lifestyle photograph. No fake discounts:
 * the offer is Xirel's real commission service.
 */
export async function AtelierPromo() {
  const [{ dict }, featured] = await Promise.all([
    getServerI18n(),
    getFeaturedProductsFromDb(1),
  ]);
  const plate = featured[0];

  const bullets = [
    dict.home.promoBullet1,
    dict.home.promoBullet2,
    dict.home.promoBullet3,
  ];

  return (
    <section className="w-full bg-espresso py-14 sm:py-16 lg:py-20">
      <div className="container-shell">
        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.2fr_0.9fr] lg:gap-5">
          {/* Light product plate */}
          {plate ? (
            <Link
              href={`/shop/${plate.slug}`}
              className="group data-reveal hidden overflow-hidden bg-cream p-4 lg:block"
              aria-label={plate.name}
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f1efe7]">
                <Image
                  src={plate.images[0].src}
                  alt={plate.images[0].alt}
                  fill
                  unoptimized={isDynamicMediaSrc(plate.images[0].src)}
                  sizes="30vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium text-espresso">
                    {plate.name}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-espresso/60">
                    {plate.subtitle}
                  </p>
                </div>
                <Price value={plate.price} size="sm" className="shrink-0" />
              </div>
            </Link>
          ) : null}

          {/* Centre statement */}
          <div className="data-reveal flex flex-col justify-center px-1 py-6 text-center lg:px-6 lg:py-10">
            <span className="mx-auto inline-flex items-center rounded-full border border-cream/40 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-cream/85">
              {dict.home.promoEyebrow}
            </span>
            <h2 className="mx-auto mt-6 max-w-lg font-display text-[34px] font-semibold leading-[1.04] tracking-[-0.025em] text-cream sm:text-[44px] lg:text-[50px]">
              {dict.home.promoTitle}
            </h2>
            <p className="mx-auto mt-5 max-w-md text-[14px] leading-relaxed text-cream/75">
              {dict.home.promoDescription}
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/custom-atelier"
                className={buttonStyles({
                  size: "lg",
                  className: "border-cream bg-cream text-espresso hover:border-cream hover:bg-white hover:text-espresso",
                })}
              >
                {dict.home.promoPrimaryCta}
                <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-1 py-3 text-[13px] text-cream/80 transition-colors duration-150 ease-out hover:text-cream"
              >
                {dict.home.promoSecondaryCta}
              </Link>
            </div>
            <ul className="mx-auto mt-9 grid max-w-md gap-2 border-t border-cream/20 pt-5 text-[12px] uppercase tracking-[0.1em] text-cream/65 sm:grid-cols-3">
              {bullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          {/* Lifestyle photograph */}
          <div className="data-reveal relative min-h-[300px] overflow-hidden lg:min-h-[520px]">
            <Image
              src="/images/editorial/atelier-promo.jpg"
              alt={dict.home.promoImageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 30vw"
              className="object-cover"
            />
            <span className="absolute bottom-4 left-4 rounded-full bg-espresso/80 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-cream/90">
              {dict.home.heroMeta}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
