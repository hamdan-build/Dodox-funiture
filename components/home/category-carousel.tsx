"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { isDynamicMediaSrc } from "@/lib/utils";

export interface CarouselItem {
  slug: string;
  name: string;
  tagline: string;
  image: string;
  alt: string;
  /** Real min–max price range for this category, when products exist. */
  priceRange?: string;
}

/**
 * Reference category rail: bordered portrait cards on a horizontal snap
 * track, centered heading, circular prev/next controls. Scroll is native
 * (touch + keyboard + trackpad); the buttons just nudge it.
 */
export function CategoryCarousel({
  items,
  title,
  description,
  viewAllLabel,
  prevLabel,
  nextLabel,
}: {
  items: CarouselItem[];
  title: string;
  description: string;
  viewAllLabel: string;
  prevLabel: string;
  nextLabel: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>("[data-carousel-card]");
    const step = card ? card.offsetWidth + 16 : track.clientWidth * 0.8;
    track.scrollBy({ left: step * direction, behavior: "smooth" });
  };

  return (
    <section className="border-t border-border-default py-14 sm:py-16 lg:py-20">
      <div className="container-shell">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="display-title data-reveal">{title}</h2>
          <p
            className="data-reveal mx-auto mt-4 max-w-md text-[13px] leading-relaxed text-fg-muted sm:text-[14px]"
            style={{ transitionDelay: "0.1s" }}
          >
            {description}
          </p>
        </div>

        <div
          ref={trackRef}
          className="hide-scrollbar -mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0"
          role="list"
          aria-label={title}
        >
          {items.map((item, index) => (
            <Link
              key={item.slug}
              href={`/shop?category=${item.slug}`}
              role="listitem"
              data-carousel-card
              className="group w-[72%] shrink-0 snap-start sm:w-[44%] lg:w-[calc((100%-3rem)/4)]"
              style={{ transitionDelay: `${0.08 * index}s` }}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-bg-raised">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  unoptimized={isDynamicMediaSrc(item.image)}
                  sizes="(max-width: 640px) 72vw, (max-width: 1024px) 44vw, 25vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="px-1 pb-1 pt-3.5">
                <h3 className="text-[14px] font-medium text-fg-primary">
                  {item.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-fg-muted">
                  {item.tagline}
                </p>
                {item.priceRange ? (
                  <p className="mt-1.5 text-[12px] font-medium text-fg-primary">
                    {item.priceRange}
                  </p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-7 flex flex-col items-center gap-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label={prevLabel}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border-default text-fg-primary transition-colors duration-150 ease-out hover:border-fg-primary hover:bg-bg-hover"
            >
              <ChevronLeft size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label={nextLabel}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border-default text-fg-primary transition-colors duration-150 ease-out hover:border-fg-primary hover:bg-bg-hover"
            >
              <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          <Link href="/shop" className="link-underline text-[13px]">
            {viewAllLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
