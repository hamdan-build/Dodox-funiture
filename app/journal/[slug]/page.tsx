import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { formatLocalizedDate } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import { getPublishedJournalPostBySlugFromDb } from "@/lib/server/services/cms.service";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const [{ slug }, { dict }] = await Promise.all([params, getServerI18n()]);
  const { post } = await getPublishedJournalPostBySlugFromDb(slug);
  if (!post) {
    return buildMetadata({
      title: dict.pages.notFoundTitle,
      description: dict.pages.notFoundDesc,
      path: `/journal/${slug}`,
      noIndex: true,
    });
  }
  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/journal/${post.slug}`,
    image: post.image,
    type: "article",
  });
}

export default async function JournalEntryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, { locale, dict }] = await Promise.all([
    params,
    getServerI18n(),
  ]);
  const { post, related } = await getPublishedJournalPostBySlugFromDb(slug);
  if (!post) notFound();

  const p = dict.pages;

  return (
    <>
      <div className="container-shell pt-5">
        <Breadcrumbs
          items={[
            { label: p.journalBreadcrumb, href: "/journal" },
            { label: post.title },
          ]}
        />
      </div>

      <article className="container-shell pb-12 pt-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">
            {post.category} · {post.readTime}
          </p>
          <h1 className="mt-3 font-display text-[34px] leading-[1.08] text-fg-primary sm:text-[48px]">
            {post.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[14px] leading-relaxed text-fg-secondary">
            {post.excerpt}
          </p>
          <p className="mt-4 text-[9px] uppercase tracking-[0.16em] text-fg-muted">
            {formatLocalizedDate(post.date, locale)} · {p.journalBylineSuffix}
          </p>
        </div>

        <div className="relative mx-auto mt-8 aspect-[16/9] w-full max-w-4xl overflow-hidden bg-bg-subtle">
          <Image
            src={post.image}
            alt={post.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 900px"
            className="object-cover"
          />
        </div>

        <div className="mx-auto mt-9 max-w-2xl">
          <div className="prose-editorial">
            {post.body.map((block, index) => {
              if (block.type === "heading") {
                return <h2 key={index}>{block.text}</h2>;
              }
              if (block.type === "quote") {
                return <blockquote key={index}>{block.text}</blockquote>;
              }
              return <p key={index}>{block.text}</p>;
            })}
          </div>

          {post.isSample !== false ? (
            <div className="mt-8 border border-border-default bg-bg-subtle/40 p-4 text-[10.5px] leading-relaxed text-fg-muted">
              <strong className="font-medium text-fg-primary">
                {p.journalEditorialStrong}
              </strong>{" "}
              {p.journalEditorialBody}
            </div>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-border-default pt-5">
            <Link
              href="/journal"
              className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-fg-primary transition-colors hover:text-accent"
            >
              <ArrowLeft size={12} strokeWidth={1.5} aria-hidden="true" />
              {p.journalAllEntries}
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-accent"
            >
              {p.journalExploreCollection}
              <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="border-y border-border-default bg-bg-card py-12">
          <div className="container-shell">
            <h2 className="font-display text-2xl text-fg-primary">
              {p.journalContinueReading}
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              {related.map((entry) => (
                <Link
                  key={entry.slug}
                  href={`/journal/${entry.slug}`}
                  className="group"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-bg-subtle">
                    <Image
                      src={entry.image}
                      alt={entry.alt}
                      fill
                      sizes="33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <p className="mt-3 text-[9px] uppercase tracking-[0.14em] text-accent">
                    {entry.category}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl leading-snug text-fg-primary group-hover:text-accent">
                    {entry.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <NewsletterSection />
    </>
  );
}
