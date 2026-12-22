import { NewsletterForm } from "@/components/forms/newsletter-form";
import { siteConfig } from "@/data/site";
import { getServerI18n } from "@/lib/i18n/server";

export async function NewsletterSection() {
  const { dict, f } = await getServerI18n();

  return (
    <section className="container-shell py-14 sm:py-16 lg:py-20">
      <div className="grid gap-8 border border-border-default bg-bg-raised/65 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
        <div>
          <p className="eyebrow">{dict.home.newsletterEyebrow}</p>
          <h2 className="mt-3 display-title max-w-md">
            {dict.home.newsletterTitle}
          </h2>
          <p className="mt-3 max-w-md text-[13px] leading-relaxed text-fg-secondary">
            {f(dict.home.newsletterDescription, {
              city: siteConfig.contact.city,
            })}
          </p>
        </div>
        <NewsletterForm variant="panel" />
      </div>
    </section>
  );
}
