import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Video } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { getServerI18n } from "@/lib/i18n/server";

export async function AtelierPromo() {
  const { dict } = await getServerI18n();

  const bullets = [
    dict.home.promoBullet1,
    dict.home.promoBullet2,
    dict.home.promoBullet3,
  ];

  return (
    <section className="container-shell py-14 sm:py-16 lg:py-20">
      <div className="relative grid overflow-hidden border border-border-default bg-olive lg:grid-cols-2">
        <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-12 lg:px-12 lg:py-14">
          <p className="inline-flex items-center gap-2 border border-cream/20 bg-cream/5 px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-cream/80">
            {dict.home.promoBadge}
          </p>
          <h2 className="mt-5 max-w-md font-display text-[34px] leading-[1.05] text-cream sm:text-[42px] lg:text-[46px]">
            {dict.home.promoTitle}
          </h2>
          <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-cream/75">
            {dict.home.promoDescription}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/custom-atelier" className={buttonStyles({ size: "md" })}>
              {dict.home.promoPrimaryCta}
              <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-1 py-2 text-[11px] uppercase tracking-[0.16em] text-cream/80 transition-colors hover:text-cream"
            >
              <Video size={13} strokeWidth={1.4} aria-hidden="true" />
              {dict.home.promoSecondaryCta}
            </Link>
          </div>
          <div className="mt-8 grid gap-2 border-t border-cream/15 pt-5 text-[11px] uppercase tracking-[0.12em] text-cream/70 sm:grid-cols-3">
            {bullets.map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <Check
                  size={11}
                  strokeWidth={1.6}
                  className="text-fg-sidebar-accent"
                  aria-hidden="true"
                />
                {item}
              </span>
            ))}
          </div>
        </div>
        <div className="relative min-h-[260px] lg:min-h-[460px]">
          <Image
            src="/images/editorial/atelier-promo.jpg"
            alt={dict.home.promoImageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-olive/60 via-transparent to-transparent lg:from-olive/40" />
        </div>
      </div>
    </section>
  );
}
