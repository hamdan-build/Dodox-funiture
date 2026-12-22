import type { Metadata } from "next";
import { JournalList } from "@/components/home/journal-list";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { getServerI18n } from "@/lib/i18n/server";
import { getPublishedJournalPostsFromDb } from "@/lib/server/services/cms.service";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.pages.journalBreadcrumb,
    description: dict.pages.journalHeroDesc,
    path: "/journal",
    image: "/images/rooms/living-room.jpg",
  });
}

export default async function JournalPage() {
  const [{ dict }, posts] = await Promise.all([
    getServerI18n(),
    getPublishedJournalPostsFromDb(),
  ]);

  return (
    <>
      <div className="container-shell pt-5">
        <Breadcrumbs items={[{ label: dict.pages.journalBreadcrumb }]} />
      </div>
      <JournalList initialPosts={posts} />
      <NewsletterSection />
    </>
  );
}
