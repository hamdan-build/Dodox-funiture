import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { StarRating } from "@/components/ui/star-rating";
import { getServerI18n } from "@/lib/i18n/server";
import { getPublishedTestimonialsFromDb } from "@/lib/server/services/cms.service";

export async function Testimonials() {
  const [{ dict }, testimonials] = await Promise.all([
    getServerI18n(),
    getPublishedTestimonialsFromDb(),
  ]);

  return (
    <section className="container-shell py-16 sm:py-20 lg:py-24">
      <SectionHeading
        eyebrow={dict.home.testimonialsEyebrow}
        title={dict.home.testimonialsTitle}
        action={
          <Link
            href="/journal"
            className="link-underline hidden text-[10px] sm:inline-flex"
          >
            {dict.home.testimonialsReadJournal}
            <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        }
      />

      <div className="mt-9 grid gap-3 md:grid-cols-3">
        {testimonials.map((testimonial) => (
          <figure
            key={testimonial.id}
            className="flex flex-col border border-border-default bg-bg-card p-5 sm:p-6"
          >
            <div className="flex items-start justify-between">
              <StarRating rating={5} showValue={false} size={11} />
              <Quote
                size={16}
                strokeWidth={1.2}
                className="text-fg-muted"
                aria-hidden="true"
              />
            </div>
            <blockquote className="mt-4 flex-1 font-display text-[18px] leading-[1.45] text-fg-primary sm:text-[20px]">
              “{testimonial.quote}”
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3 border-t border-border-default/80 pt-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-peach text-[10px] font-medium text-peach-ink">
                {testimonial.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-fg-primary">
                  {testimonial.author}
                </p>
                <p className="truncate text-[10px] text-fg-muted">
                  {testimonial.location} · {testimonial.piece}
                </p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>

      <p className="mt-5 text-[10px] leading-relaxed text-fg-muted">
        {dict.home.testimonialsDisclaimer}
      </p>
    </section>
  );
}
