import { CategoryCarousel } from "@/components/home/category-carousel";
import { getServerI18n } from "@/lib/i18n/server";
import {
  getPublishedCategoriesFromDb,
  getPublishedProductsFromDb,
} from "@/lib/server/services/catalogue.service";

/**
 * Shop-by-room entry: server fetch + i18n, then the reference-style
 * borderless category rail with real per-category price ranges computed
 * from published products (never invented figures).
 */
export async function CuratedSpaces({
  categories,
}: {
  categories?: import("@/types").Category[];
}) {
  const [{ dict, formatRwf }, liveCategories, products] = await Promise.all([
    getServerI18n(),
    categories ? Promise.resolve(categories) : getPublishedCategoriesFromDb(),
    getPublishedProductsFromDb(),
  ]);
  const spaces = liveCategories.slice(0, 6);

  if (!spaces.length) return null;

  const priceRange = (slug: string): string | undefined => {
    const prices = products
      .filter((product) => product.category === slug)
      .map((product) => product.price);
    if (!prices.length) return undefined;
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return min === max
      ? formatRwf(min)
      : `${formatRwf(min)} – ${formatRwf(max)}`;
  };

  return (
    <CategoryCarousel
      items={spaces.map((space) => ({
        slug: space.slug,
        name: space.name,
        tagline: space.tagline,
        image: space.image,
        alt: space.alt,
        priceRange: priceRange(space.slug),
      }))}
      title={dict.home.spacesTitle}
      description={dict.home.spacesDescription}
      viewAllLabel={dict.home.spacesViewFull}
      prevLabel={dict.home.spacesPrevAria}
      nextLabel={dict.home.spacesNextAria}
    />
  );
}
