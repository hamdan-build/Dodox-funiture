import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { getServerI18n } from "@/lib/i18n/server";
import { getPublishedJournalPostsFromDb } from "@/lib/server/services/cms.service";
import { formatDate } from "@/lib/utils";

export async function JournalPreview() {
  const [{ locale, dict }, allPosts] = await Promise.all([
    getServerI18n(),
    getPublishedJournalPostsFromDb(),
  ]);
  const posts = allPosts.slice(0, 3);

  return (
    <section className="border-t border-border-default/70 bg-bg-card py-16 sm:py-20 lg:py-24">
      <div className="container-shell">
        <SectionHeading
          eyebrow={dict.home.journalEyebrow}
          title={dict.home.journalTitle}
          description={dict.home.journalDescription}
          action={
            <Link href="/journal" className="link-underline text-[11px]">
              {dict.home.journalViewAll}
              <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-9 grid gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <article key={post.slug} className="group">
              <Link href={`/journal/${post.slug}`} className="block">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-bg-raised">
                  <Image
                    src={post.image}
                    alt={post.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="mt-4">
                  <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
                    <span className="text-accent">{post.category}</span>
                    <span
                      className="h-2.5 w-px bg-border-default"
                      aria-hidden="true"
                    />
                    {formatDate(
                      post.date,
                      { day: "numeric", month: "short" },
                      locale,
                    )}
                  </p>
                  <h3 className="mt-2 font-display text-[22px] leading-snug text-fg-primary transition-colors group-hover:text-accent">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-fg-muted">
                    {post.excerpt}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-fg-secondary">
                    {post.readTime}
                    <ArrowRight
                      size={11}
                      strokeWidth={1.5}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
