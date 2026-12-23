import { BadgeCheck, Star } from "lucide-react";
import { StarRating } from "@/components/ui/star-rating";
import { getReviewsForProduct, reviewHistogram } from "@/data/reviews";
import { getServerI18n } from "@/lib/i18n/server";
import type { Product } from "@/types";

export async function ProductReviews({ product }: { product: Product }) {
  const { dict, f } = await getServerI18n();
  const reviews = getReviewsForProduct(product.slug);
  const histogram = reviewHistogram(reviews);
  const average = reviews.length
    ? reviews.reduce((total, review) => total + review.rating, 0) /
      reviews.length
    : product.rating ?? 0;

  return (
    <section className="container-shell py-14 sm:py-16 lg:py-20">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <div>
          <p className="eyebrow">{dict.product.reviewsEyebrow}</p>
          <h2 className="mt-2 display-title">{dict.product.reviewsTitle}</h2>
          {reviews.length ? (
            <div className="mt-4">
              <div className="flex items-center gap-3">
                <span className="font-display text-4xl tabular-nums text-fg-primary">
                  {average.toFixed(1)}
                </span>
                <div>
                  <StarRating rating={average} showValue={false} size={13} />
                  <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-fg-muted">
                    {f(
                      reviews.length === 1
                        ? dict.product.reviewsCountSingular
                        : dict.product.reviewsCountPlural,
                      { count: reviews.length },
                    )}
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-sm text-[12px] leading-relaxed text-fg-muted">
                {dict.product.reviewsSampleNote}
              </p>
            </div>
          ) : (
            <p className="mt-4 max-w-sm text-[12px] leading-relaxed text-fg-muted">
              {dict.product.reviewsNone}
            </p>
          )}
        </div>

        <div className="space-y-5">
          {reviews.length ? (
            <>
              <div className="border border-border-default bg-bg-card p-5">
                <div className="space-y-2.5">
                  {histogram.map((row) => (
                    <div key={row.star} className="flex items-center gap-3">
                      <span className="w-12 text-[11px] text-fg-muted">
                        {f(dict.product.reviewsStarLabel, { star: row.star })}
                      </span>
                      <div className="h-1.5 flex-1 bg-bg-raised">
                        <div
                          className="h-full bg-accent"
                          style={{ width: `${row.percentage}%` }}
                        />
                      </div>
                      <span className="w-5 text-right text-[11px] tabular-nums text-fg-muted">
                        {row.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {reviews.slice(0, 2).map((review) => (
                  <figure
                    key={review.id}
                    className="flex flex-col border border-border-default bg-bg-card p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="flex gap-0.5"
                        aria-label={f(dict.product.reviewsOutOfFive, {
                          rating: review.rating,
                        })}
                      >
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            size={10}
                            strokeWidth={1.3}
                            aria-hidden="true"
                            className={
                              index < review.rating
                                ? "fill-accent text-accent"
                                : "fill-transparent text-border-strong"
                            }
                          />
                        ))}
                      </span>
                      <span className="text-[11px] text-fg-muted">
                        {review.date}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-[18px] leading-snug text-fg-primary">
                      “{review.title}”
                    </h3>
                    <blockquote className="mt-2 flex-1 text-[11.5px] leading-relaxed text-fg-secondary">
                      {review.body}
                    </blockquote>
                    <figcaption className="mt-4 flex items-center justify-between gap-2 border-t border-border-default pt-3">
                      <div>
                        <p className="text-[11px] font-medium text-fg-primary">
                          {review.author}
                        </p>
                        <p className="text-[11px] text-fg-muted">
                          {f(dict.product.reviewsVerifiedBuyer, {
                            location: review.location,
                          })}
                        </p>
                      </div>
                      {review.tag ? (
                        <span className="inline-flex items-center gap-1 bg-bg-raised px-1.5 py-1 text-[11px] uppercase tracking-[0.08em] text-fg-secondary">
                          <BadgeCheck
                            size={9}
                            strokeWidth={1.6}
                            className="text-accent"
                            aria-hidden="true"
                          />
                          {review.tag}
                        </span>
                      ) : null}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </>
          ) : (
            <div className="border border-dashed border-border-default bg-bg-card p-8 text-center">
              <p className="font-display text-xl text-fg-primary">
                {dict.product.reviewsPendingTitle}
              </p>
              <p className="mx-auto mt-2 max-w-sm text-[12px] leading-relaxed text-fg-muted">
                {dict.product.reviewsPendingDesc}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
