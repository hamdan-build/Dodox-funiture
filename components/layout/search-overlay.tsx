"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { categories as fallbackCategories } from "@/data/categories";
import { products as fallbackProducts } from "@/data/products";
import { useDialog } from "@/hooks/use-dialog";
import { useLockBodyScroll } from "@/hooks/use-lock-body-scroll";
import { translateRoomShortName } from "@/lib/i18n";
import { isDynamicMediaSrc } from "@/lib/utils";
import { useUiStore } from "@/store/ui";
import type { Category, Product } from "@/types";

export function SearchOverlay() {
  const { dict, f, formatRwf } = useI18n();
  const open = useUiStore((state) => state.searchOpen);
  const setOpen = useUiStore((state) => state.setSearchOpen);
  const [query, setQuery] = useState("");
  const [liveProducts, setLiveProducts] = useState<Product[]>(fallbackProducts);
  const [liveCategories, setLiveCategories] =
    useState<Category[]>(fallbackCategories);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useDialog(open, () => setOpen(false));
  useLockBodyScroll(open);

  useEffect(() => {
    if (open) {
      const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
      fetch("/api/products")
        .then(
          (res) =>
            (res.ok
              ? res.json()
              : Promise.resolve(null)) as Promise<{
              data?: { products?: Product[]; categories?: Category[] };
            } | null>,
        )
        .then((json) => {
          if (json?.data?.products?.length) setLiveProducts(json.data.products);
          if (json?.data?.categories?.length)
            setLiveCategories(json.data.categories);
        })
        .catch(() => {});
      return () => window.cancelAnimationFrame(frame);
    }
    setQuery("");
  }, [open]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return liveProducts.filter((p) => p.featured).slice(0, 4);
    return liveProducts
      .filter((product) =>
        [
          product.name,
          product.subtitle,
          product.category,
          product.collection ?? "",
          ...product.materials,
          ...(product.tags ?? []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(trimmed),
      )
      .slice(0, 6);
  }, [query, liveProducts]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[75]" role="presentation">
      <button
        type="button"
        aria-label={dict.nav.searchDialogCloseAria}
        onClick={() => setOpen(false)}
        className="absolute inset-0 h-full w-full cursor-default bg-overlay backdrop-blur-[2px] animate-fade-in"
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={dict.nav.searchDialogTitle}
        className="relative border-b border-border-default bg-bg-app shadow-[var(--shadow-modal)] animate-fade-up"
      >
        <div className="container-shell py-6 sm:py-8">
          <div className="flex items-center gap-3 border-b border-border-default pb-4">
            <Search
              size={18}
              strokeWidth={1.5}
              className="shrink-0 text-accent"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={dict.nav.searchInputPlaceholder}
              className="w-full bg-transparent font-display text-xl text-fg-primary placeholder:text-fg-muted/70 focus:outline-none sm:text-2xl"
              aria-label={dict.nav.searchDialogTitle}
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-fg-muted hover:text-fg-primary"
                aria-label={dict.nav.searchClearAria}
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-default text-fg-primary transition-colors hover:bg-bg-hover"
              aria-label={dict.nav.searchDialogCloseAria}
            >
              <X size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
            <div>
              <p className="eyebrow mb-3">{dict.nav.popularSearches}</p>
              <div className="flex flex-wrap gap-2">
                {dict.nav.popularTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="border border-border-default bg-bg-card px-3 py-1.5 text-[11px] text-fg-secondary transition-colors hover:border-border-strong hover:bg-bg-hover hover:text-fg-primary"
                  >
                    {term}
                  </button>
                ))}
              </div>
              <p className="eyebrow mb-3 mt-6">{dict.nav.curatedSpaces}</p>
              <ul className="space-y-1.5">
                {liveCategories.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={`/shop?category=${category.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between py-1 text-[13px] text-fg-secondary transition-colors hover:text-accent"
                    >
                      {translateRoomShortName(
                        dict,
                        category.slug,
                        category.name,
                      )}
                      <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="eyebrow">
                  {query
                    ? f(dict.nav.matchingPieces, { count: results.length })
                    : dict.nav.featuredPieces}
                </p>
                {query ? (
                  <Link
                    href={`/shop?q=${encodeURIComponent(query)}`}
                    onClick={() => setOpen(false)}
                    className="text-[11px] uppercase tracking-[0.14em] text-accent hover:underline"
                  >
                    {dict.nav.viewAllResults}
                  </Link>
                ) : null}
              </div>

              {results.length === 0 ? (
                <div className="border border-border-default bg-bg-card px-6 py-10 text-center">
                  <p className="font-display text-2xl text-fg-primary">
                    {f(dict.nav.noResultsTitle, { query })}
                  </p>
                  <p className="mt-2 text-[13px] text-fg-muted">
                    {dict.nav.noResultsDesc}
                  </p>
                  <Link
                    href="/custom-atelier"
                    onClick={() => setOpen(false)}
                    className="mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-accent"
                  >
                    {dict.nav.askAtelierLink}
                    <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {results.map((product) => (
                    <Link
                      key={product.id}
                      href={`/shop/${product.slug}`}
                      onClick={() => setOpen(false)}
                      className="group border border-border-default/80 bg-bg-card p-2.5 transition-colors hover:border-border-strong"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-bg-raised">
                        <Image
                          src={product.images[0].src}
                          alt={product.images[0].alt}
                          fill
                          unoptimized={isDynamicMediaSrc(product.images[0].src)}
                          sizes="(max-width: 640px) 45vw, 200px"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </div>
                      <p className="mt-2.5 font-display text-[15px] leading-snug text-fg-primary">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-[11px] tabular-nums text-fg-muted">
                        {formatRwf(product.price)}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
