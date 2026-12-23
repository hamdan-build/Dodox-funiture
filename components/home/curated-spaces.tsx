import Image from "next/image";
import Link from "next/link";
import { getServerI18n } from "@/lib/i18n/server";
import { getPublishedCategoriesFromDb } from "@/lib/server/services/catalogue.service";
import { isDynamicMediaSrc } from "@/lib/utils";

/**
 * Asymmetric category mosaic: two wide stages over three tall tiles.
 * Room names do the work — no gradient captions, no decorative numbering.
 */
export async function CuratedSpaces({
  categories,
}: {
  categories?: import("@/types").Category[];
}) {
  const [{ dict }, liveCategories] = await Promise.all([
    getServerI18n(),
    categories ? Promise.resolve(categories) : getPublishedCategoriesFromDb(),
  ]);
  const spaces = liveCategories.slice(0, 5);

  if (!spaces.length) return null;

  return (
    <section className="border-t border-border-default bg-bg-subtle/40 py-14 sm:py-16 lg:py-20">
      <div className="container-shell">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
          <h2 className="display-title">{dict.home.spacesTitle}</h2>
          <p className="max-w-sm text-[13px] leading-relaxed text-fg-muted sm:text-right">
            {dict.home.spacesDescription}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12">
          {spaces.map((space, index) => {
            const wide = index < 2;
            const className = wide
              ? "lg:col-span-6"
              : "lg:col-span-4";
            return (
              <Link
                key={space.slug}
                href={`/shop?category=${space.slug}`}
                className={`group relative isolate block overflow-hidden bg-bg-raised ${className} ${
                  wide ? "" : "max-lg:col-span-1"
                }`}
              >
                <div
                  className={`relative w-full ${
                    wide ? "aspect-[4/3]" : "aspect-[4/5]"
                  }`}
                >
                  <Image
                    src={space.image}
                    alt={space.alt}
                    fill
                    unoptimized={isDynamicMediaSrc(space.image)}
                    sizes={
                      wide ? "(max-width: 1024px) 50vw, 50vw" : "(max-width: 1024px) 50vw, 33vw"
                    }
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/80 via-espresso/35 to-transparent px-4 pb-4 pt-14 sm:px-5 sm:pb-5">
                  <h3 className="font-display text-[19px] font-semibold tracking-[-0.01em] text-cream sm:text-[23px]">
                    {space.name}
                  </h3>
                </div>
              </Link>
            );
          })}
        </div>

        <Link
          href="/shop"
          className="link-underline mt-6 inline-flex text-[13px]"
        >
          {dict.home.spacesViewFull}
        </Link>
      </div>
    </section>
  );
}
