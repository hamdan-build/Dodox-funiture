import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { curatedSpaces as defaultSpaces } from "@/data/categories";
import { translateRoomShortName } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import { getPublishedCategoriesFromDb } from "@/lib/server/services/catalogue.service";
import { isDynamicMediaSrc } from "@/lib/utils";
import type { Category } from "@/types";

export async function CuratedSpaces({
  categories,
}: {
  categories?: Category[];
}) {
  const [{ dict }, liveCategories] = await Promise.all([
    getServerI18n(),
    categories ? Promise.resolve(categories) : getPublishedCategoriesFromDb(),
  ]);
  const customAtelierTile = defaultSpaces[defaultSpaces.length - 1];

  const spaces = [
    ...liveCategories.slice(0, 5).map((cat, idx) => ({
      slug: cat.slug,
      eyebrow: `${String(idx + 1).padStart(2, "0")} · ${translateRoomShortName(
        dict,
        cat.slug,
        cat.shortName,
      )}`,
      title: cat.name,
      blurb: cat.tagline || cat.description,
      image: cat.image,
      alt: cat.alt,
      href: `/shop?category=${cat.slug}`,
    })),
    {
      ...customAtelierTile,
      title: dict.nav.footerLinkAtelier,
    },
  ];

  return (
    <section className="container-shell py-16 sm:py-20 lg:py-24">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
        <div>
          <p className="eyebrow mb-3">{dict.home.spacesEyebrow}</p>
          <h2 className="display-title">{dict.home.spacesTitle}</h2>
        </div>
        <div className="sm:max-w-[300px] sm:text-right">
          <p className="text-[12px] leading-relaxed text-fg-muted">
            {dict.home.spacesDescription}
          </p>
          <Link
            href="/shop"
            className="link-underline mt-3 hidden text-[11px] sm:inline-flex"
          >
            {dict.home.spacesViewFull}
            <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {spaces.map((space) => (
          <Link
            key={space.slug}
            href={space.href}
            className="group relative isolate overflow-hidden bg-bg-raised"
          >
            <div className="relative aspect-[4/5] w-full sm:aspect-[4/4.4]">
              <Image
                src={space.image}
                alt={space.alt}
                fill
                unoptimized={isDynamicMediaSrc(space.image)}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/88 via-espresso/28 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-100" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 lg:p-6">
              <p className="text-[11px] uppercase tracking-[0.22em] text-cream/70 sm:text-[11px]">
                {space.eyebrow}
              </p>
              <h3 className="mt-1.5 font-display text-[22px] leading-tight text-cream sm:text-[26px]">
                {space.title}
              </h3>
              <div className="mt-1 flex items-end justify-between gap-3">
                <p className="max-w-[85%] line-clamp-2 text-[11px] leading-relaxed text-cream/75 sm:text-[11px]">
                  {space.blurb}
                </p>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cream/35 text-cream transition-all duration-500 group-hover:border-cream group-hover:bg-cream group-hover:text-espresso">
                  <ArrowRight
                    size={13}
                    strokeWidth={1.5}
                    className="-rotate-45"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <Link
        href="/shop"
        className="link-underline mt-8 inline-flex text-[11px] sm:hidden"
      >
        {dict.home.spacesViewFull}
        <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
      </Link>
    </section>
  );
}
