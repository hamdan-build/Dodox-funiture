import type { Metadata } from "next";
import { AtelierPromo } from "@/components/home/atelier-promo";
import { Craftsmanship } from "@/components/home/craftsmanship";
import { CuratedSpaces } from "@/components/home/curated-spaces";
import { FeaturedProducts } from "@/components/home/featured-products";
import { Hero } from "@/components/home/hero";
import { Marquee } from "@/components/home/marquee";
import { ProofStrip } from "@/components/home/proof-strip";
import { JournalPreview } from "@/components/home/journal-preview";
import { Showroom } from "@/components/home/showroom";
import { siteConfig } from "@/data/site";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Xirel Furniture — Handcrafted furniture for Kigali homes",
  description: siteConfig.description,
  path: "/",
});

/**
 * Reference-led editorial sequence: photographic hero → category rail →
 * bordered best-seller grid → materials/editorial → dark commission band →
 * journal cards → showroom visit band. Every section changes composition.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      {/* Reference: the promo marquee sits immediately below the hero. */}
      <Marquee />
      <CuratedSpaces />
      <FeaturedProducts />
      <Craftsmanship />
      <AtelierPromo />
      <JournalPreview />
      <ProofStrip />
      <Showroom />
    </>
  );
}
