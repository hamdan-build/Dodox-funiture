"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import {
  journalCategories,
  journalPosts as fallbackJournalPosts,
} from "@/data/journal";
import { cn } from "@/lib/utils";
import type { JournalPost } from "@/types";

export function JournalList({
  initialPosts,
}: {
  initialPosts?: JournalPost[];
}) {
  const { dict, f, formatDate } = useI18n();
  const sourcePosts =
    initialPosts && initialPosts.length > 0
      ? initialPosts
      : fallbackJournalPosts;
  const [category, setCategory] = useState<string>("All");
  const featured = sourcePosts.find((post) => post.featured) ?? sourcePosts[0];

  const categories = useMemo(() => {
    const dynamic = Array.from(new Set(sourcePosts.map((p) => p.category)));
    return Array.from(new Set([...journalCategories, ...dynamic]));
  }, [sourcePosts]);

  const posts = useMemo(() => {
    return category === "All"
      ? sourcePosts
      : sourcePosts.filter((post) => post.category === category);
  }, [category, sourcePosts]);

  return (
    <>
      <section className="container-shell pb-10 pt-6 sm:pt-10">
        <div className="grid items-stretch gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <Link
            href={`/journal/${featured.slug}`}
            className="group relative isolate min-h-[340px] overflow-hidden bg-bg-raised sm:min-h-[420px] lg:order-1"
          >
            <Image
              src={featured.image}
              alt={featured.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/88 via-espresso/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <p className="text-[11px] uppercase tracking-[0.2em] text-cream/75">
                {f(dict.pages.journalFeaturedPrefix, {
                  category: featured.category,
                })}
              </p>
              <h2 className="mt-2 max-w-lg font-display text-[28px] leading-tight text-cream sm:text-[36px]">
                {featured.title}
              </h2>
              <p className="mt-2 max-w-md text-[11.5px] leading-relaxed text-cream/75">
                {featured.excerpt}
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-cream">
                {dict.pages.journalReadStory}
                <ArrowRight size={11} strokeWidth={1.5} aria-hidden="true" />
              </span>
            </div>
          </Link>

          <div className="flex flex-col justify-center border border-border-default bg-bg-card p-6 sm:p-8 lg:order-2">
            <p className="eyebrow">{dict.pages.journalEyebrow}</p>
            <h1 className="mt-2 display-title">{dict.pages.journalHeroTitle}</h1>
            <p className="mt-3 text-[12.5px] leading-relaxed text-fg-muted">
              {dict.pages.journalHeroDesc}
            </p>
            <p className="mt-4 border-l border-accent/45 pl-3 text-[11px] leading-relaxed text-fg-muted">
              {dict.pages.journalSampleNote}
            </p>
          </div>
        </div>
      </section>

      <section className="container-shell pb-6">
        <div className="flex gap-2 overflow-x-auto border-y border-border-default/80 py-3 hide-scrollbar">
          {categories.map((entry) => {
            const label = entry === "All" ? dict.common.all : entry;
            const active = category === entry;
            return (
              <button
                key={entry}
                type="button"
                onClick={() => setCategory(entry)}
                className={cn(
                  "shrink-0 px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] transition-colors",
                  active
                    ? "bg-accent text-fg-on-accent"
                    : "border border-border-default bg-bg-card text-fg-secondary hover:bg-bg-hover hover:text-fg-primary",
                )}
                aria-pressed={active}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="container-shell pb-16">
        {posts.length === 0 ? (
          <p className="py-12 text-center font-display text-2xl text-fg-primary">
            {dict.pages.journalEmptyCategory}
          </p>
        ) : (
          <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article key={post.slug} className="group">
                <Link href={`/journal/${post.slug}`}>
                  <div className="relative aspect-[4/3] overflow-hidden bg-bg-raised">
                    <Image
                      src={post.image}
                      alt={post.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <p className="mt-3.5 flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                    <span className="text-accent">{post.category}</span>
                    <span className="h-2.5 w-px bg-border-default" aria-hidden="true" />
                    {formatDate(post.date, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  <h2 className="mt-2 font-display text-[23px] leading-snug text-fg-primary transition-colors group-hover:text-accent">
                    {post.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-fg-muted">
                    {post.excerpt}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-fg-secondary">
                    {post.readTime}
                    <ArrowRight
                      size={11}
                      strokeWidth={1.5}
                      className="transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
