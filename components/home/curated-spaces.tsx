import { CategoryCarousel } from "@/components/home/category-carousel";
import { getServerI18n } from "@/lib/i18n/server";
import { getPublishedCategoriesFromDb } from "@/lib/server/services/catalogue.service";

/**
 * Shop-by-room entry: server fetch + i18n, then the reference-style
 * horizontal category rail (see category-carousel.tsx).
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
  const spaces = liveCategories.slice(0, 6);

  if (!spaces.length) return null;

  return (
    <CategoryCarousel
      items={spaces.map((space) => ({
        slug: space.slug,
        name: space.name,
        tagline: space.tagline,
        image: space.image,
        alt: space.alt,
      }))}
      title={dict.home.spacesTitle}
      description={dict.home.spacesDescription}
      viewAllLabel={dict.home.spacesViewFull}
      prevLabel={dict.home.spacesPrevAria}
      nextLabel={dict.home.spacesNextAria}
    />
  );
}
