import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { getServerI18n } from "@/lib/i18n/server";
import { getPublishedJournalPostsFromDb } from "@/lib/server/services/cms.service";

/**
 * Reference journal row: image-led cards with a bottom wash — category tag
 * and title overlaid, three across, real entries only.
 */
export async function JournalPreview() {
  const { dict } = await getServerI18n();
  const allPosts = await getPublishedJournalPostsFromDb();
  const posts = allPosts.slice(0, 3);

  if (!posts.length) return null;

  return (
    <section className="border-t border-border-default py-14 sm:py-16 lg:py-20">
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

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {posts.map((post, index) => (
            <article
              key={post.slug}
              className="data-reveal group relative isolate aspect-[4/3] overflow-hidden bg-bg-raised"
              style={{ transitionDelay: `${index * 0.08}s` }}
            >
              <Link href={`/journal/${post.slug}`} className="block h-full w-full">
                <Image
                  src={post.image}
                  alt={post.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/25 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <span className="inline-flex items-center rounded-full border border-cream/40 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-cream/90">
                    {post.category}
                  </span>
                  <h3 className="mt-3 font-display text-[19px] font-semibold leading-snug tracking-[-0.01em] text-cream sm:text-[22px]">
                    {post.title}
                  </h3>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
