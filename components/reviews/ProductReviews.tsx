import { PiSealCheckLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { formatDate } from "@/lib/format";
import type { ReviewSummary } from "@/lib/data/reviews";
import type { Review } from "@/types/shop";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { StarRating } from "./StarRating";
import { ReviewForm } from "./ReviewForm";

const t = sq.reviews;
const fmt = (n: number) => n.toFixed(1).replace(".", ",");

/** Product page reviews: summary + distribution, approved reviews (with shop replies), and the write form. */
export function ProductReviews({ productId, reviews, summary }: { productId: string; reviews: Review[]; summary: ReviewSummary }) {
  return (
    <section id="vleresimet" aria-labelledby="reviews-title" className="scroll-mt-[calc(var(--header-h)+1.5rem)] border-t border-brand-burgundy/15 py-16 lg:py-24">
      <div className="container-site grid gap-12 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-20">
        <Reveal>
          <p className="eyebrow text-brand-mauve">{t.eyebrow}</p>
          <RevealText as="h2" id="reviews-title" text={t.title} className="mt-3 text-[1.875rem] leading-tight lg:text-[2.75rem]" />
          {summary.count > 0 ? (
            <div className="mt-6">
              <p className="text-[2.75rem] leading-none">{fmt(summary.average)}</p>
              <div className="mt-2">
                <StarRating rating={summary.average} />
              </div>
              <p className="mt-2 text-[1.25rem] text-brand-mauve">{t.average(fmt(summary.average), summary.count)}</p>
              <ul className="mt-6 space-y-1.5">
                {[5, 4, 3, 2, 1].map((stars) => {
                  const n = summary.distribution[stars - 1];
                  return (
                    <li key={stars} className="flex items-center gap-3 text-[1rem]">
                      <span className="w-3 text-right" aria-hidden>
                        {stars}
                      </span>
                      <span aria-hidden className="h-1 flex-1 bg-brand-burgundy/10">
                        <span className="block h-full bg-brand-burgundy" style={{ width: `${(n / summary.count) * 100}%` }} />
                      </span>
                      <span className="sr-only">{t.starsRow(stars, n)}</span>
                      <span className="w-4 text-brand-mauve" aria-hidden>
                        {n}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <p className="mt-6 text-[1.25rem] text-brand-mauve">{t.none}</p>
          )}
        </Reveal>

        <div className="min-w-0 space-y-12">
          {reviews.length > 0 && (
            <ul className="divide-y divide-brand-burgundy/10 border-y border-brand-burgundy/10">
              {reviews.map((r) => (
                <li key={r.id} className="py-7">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <StarRating rating={r.rating} />
                    {r.title && <h3 className="text-[1.1875rem]">{r.title}</h3>}
                  </div>
                  <p className="mt-3 max-w-[48rem] text-[1.25rem] leading-[1.8] text-brand-burgundy/85">{r.body}</p>
                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[1rem] text-brand-mauve">
                    <span className="text-brand-burgundy">{r.authorName}</span>
                    <span aria-hidden>·</span>
                    <time dateTime={r.createdAt}>{formatDate(r.createdAt)}</time>
                    {r.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1">
                        <PiSealCheckLight className="h-4 w-4" aria-hidden />
                        {t.verified}
                      </span>
                    )}
                  </p>
                  {r.reply && (
                    <div className="mt-4 max-w-[44rem] border-l-2 border-brand-rose bg-brand-blush/40 px-4 py-3 text-[1.25rem] leading-relaxed">
                      <p className="eyebrow mb-1 text-[1rem] text-brand-mauve">{t.reply}</p>
                      {r.reply}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          <ReviewForm productId={productId} />
        </div>
      </div>
    </section>
  );
}
