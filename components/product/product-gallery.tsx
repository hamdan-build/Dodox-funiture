"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Expand, X } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { cn, isDynamicMediaSrc } from "@/lib/utils";
import type { ImageAsset } from "@/types";

export function ProductGallery({
  images,
  name,
  badges,
}: {
  images: ImageAsset[];
  name: string;
  badges?: string[];
}) {
  const { dict, f } = useI18n();
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const current = images[active] ?? images[0];

  return (
    <div>
      <div className="relative overflow-hidden bg-bg-raised">
        <div className="relative aspect-[4/3] w-full sm:aspect-[5/4]">
          <Image
            key={current.src}
            src={current.src}
            alt={current.alt}
            fill
            priority
            unoptimized={isDynamicMediaSrc(current.src)}
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover animate-fade-in"
          />
        </div>

        {badges?.length ? (
          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5 sm:left-4 sm:top-4">
            {badges.map((badge) => (
              <span
                key={badge}
                className="border border-border-default bg-bg-card/90 px-2.5 py-1 text-[11px] uppercase tracking-[0.16em] text-fg-secondary backdrop-blur-sm"
              >
                {badge}
              </span>
            ))}
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => setLightbox(true)}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center border border-border-default bg-bg-card/90 text-fg-primary backdrop-blur-sm transition-colors hover:bg-bg-hover sm:right-4 sm:top-4"
          aria-label={dict.product.fullscreenAria}
        >
          <Expand size={14} strokeWidth={1.5} aria-hidden="true" />
        </button>

        <div className="absolute bottom-3 left-3 bg-espresso/80 px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] text-cream backdrop-blur-sm">
          {active + 1} / {images.length}
        </div>
      </div>

      <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-5">
        {images.map((image, index) => (
          <button
            key={image.src + index}
            type="button"
            onClick={() => setActive(index)}
            className={cn(
              "relative aspect-square overflow-hidden border bg-bg-raised transition-colors",
              index === active
                ? "border-accent ring-1 ring-accent"
                : "border-border-subtle hover:border-border-strong",
            )}
            aria-label={f(dict.product.viewImageAria, {
              index: index + 1,
              alt: image.alt,
            })}
            aria-pressed={index === active}
          >
            <Image
              src={image.src}
              alt=""
              fill
              unoptimized={isDynamicMediaSrc(image.src)}
              sizes="120px"
              className="object-cover"
            />
          </button>
        ))}
        <div className="hidden aspect-square flex-col items-center justify-center gap-1 border border-border-default bg-bg-card text-center sm:flex">
          <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
            {dict.product.ergonomic}
          </span>
          <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
            {dict.product.schematic}
          </span>
          <span className="text-[11px] text-fg-muted/80">
            {dict.product.onRequest}
          </span>
        </div>
      </div>

      {lightbox ? (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center bg-espresso/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={f(dict.product.viewerAria, { name })}
        >
          <button
            type="button"
            onClick={() => setLightbox(false)}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-cream/30 text-cream transition-colors hover:bg-cream hover:text-espresso"
            aria-label={dict.product.closeViewerAria}
          >
            <X size={18} strokeWidth={1.4} aria-hidden="true" />
          </button>
          <div className="relative h-[80vh] w-full max-w-5xl">
            <Image
              src={current.src}
              alt={current.alt}
              fill
              unoptimized={isDynamicMediaSrc(current.src)}
              sizes="90vw"
              className="object-contain"
            />
          </div>
          <div className="absolute inset-x-0 bottom-6 flex justify-center gap-2">
            {images.map((image, index) => (
              <button
                key={image.src + index}
                type="button"
                onClick={() => setActive(index)}
                className={cn(
                  "h-1.5 w-8 transition-colors",
                  index === active ? "bg-cream" : "bg-cream/30",
                )}
                aria-label={f(dict.product.showImageAria, { index: index + 1 })}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
