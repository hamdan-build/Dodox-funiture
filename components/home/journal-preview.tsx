import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { getServerI18n } from "@/lib/i18n/server";
import { getPublishedJournalPostsFromDb } from "@/lib/server/services/cms.service";
import { formatDate } from "@/lib/utils";

/**
 * Journal index: one lead entry beside two compact rows — an index,
 * not three equal cards.
 */
export async function JournalPreview() {
  const [{ locale, dict }, allPosts] = await Promise.all([
    getServerI18n(),
    getPublishedJournalPostsFromDb(),
  ]);
  const [lead, ...rest] = allPosts;

  if (!lead) return null;
  const rows = rest.slice(0, 3);

  return (
    <section className="border-t border-border-default bg-bg-card py-14 sm:py-16 lg:py-20">
      <div className="container-shell">
        <SectionHeading
          title={dict.home.journalTitle}
          description={dict.home.journalDescription}
          action={
            <Link href="/journal" className="link-underline text-[13px]">
              {dict.home.journalViewAll}
              <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-8 grid gap-8 md:grid-cols-[1.35fr_1fr] md:gap-10">
          <article className="group">
            <Link href={`/journal/${lead.slug}`} className="block">
              <div className="relative aspect-[3/2] w-full overflow-hidden bg-bg-raised">
                <Image
                  src={lead.image}
                  alt={lead.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 55vw"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                />
              </div>
              <p className="mt-4 flex items-center gap-2 text-[12px] text-fg-muted">
                <span className="text-accent">{lead.category}</span>
                <span className="h-3 w-px bg-border-default" aria-hidden="true" />
                {formatDate(lead.date, { day: "numeric", month: "short" }, locale)}
              </p>
              <h3 className="mt-2 font-display text-[24px] font-semibold leading-snug tracking-[-0.01em] text-fg-primary sm:text-[28px]">
                {lead.title}
              </h3>
              <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-fg-muted">
                {lead.excerpt}
              </p>
            </Link>
          </article>

          <div className="divide-y divide-border-default border-t border-border-default md:border-t-0">
            {rows.map((post) => (
              <article key={post.slug} className="group">
                <Link
                  href={`/journal/${post.slug}`}
                  className="flex items-start gap-4 py-5"
                >
                  <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden bg-bg-raised sm:w-28">
                    <Image
                      src={post.image}
                      alt={post.alt}
                      fill
                      sizes="112px"
                      className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[12px] text-fg-muted">
                      <span className="text-accent">{post.category}</span>
                      <span
                        className="h-3 w-px bg-border-default"
                        aria-hidden="true"
                      />
                      {formatDate(
                        post.date,
                        { day: "numeric", month: "short" },
                        locale,
                      )}
                    </p>
                    <h3 className="mt-1.5 font-display text-[17px] font-semibold leading-snug tracking-[-0.01em] text-fg-primary">
                      {post.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-fg-muted">
                      {post.excerpt}
                    </p>
                  </div>
                  <ArrowRight
                    size={15}
                    strokeWidth={1.5}
                    className="mt-1 shrink-0 text-fg-muted transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
