"use client";

import Link from "next/link";
import { useState } from "react";
import { PiSealCheckLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatDate } from "@/lib/format";
import { useAdminStore } from "@/store/admin";
import type { Review, ReviewStatus } from "@/types/shop";
import { StarRating } from "@/components/reviews/StarRating";
import { AdminPageHeader, adminButton } from "../ui";

const t = sq.admin.reviews;
const TABS: ReviewStatus[] = ["ne_pritje", "aprovuar", "refuzuar"];

function ReviewCard({ review }: { review: Review }) {
  const product = useAdminStore((s) => s.products.find((p) => p.id === review.productId));
  const setStatus = useAdminStore((s) => s.setReviewStatus);
  const setReply = useAdminStore((s) => s.setReviewReply);
  const [reply, setReplyText] = useState(review.reply ?? "");
  const [saved, setSaved] = useState(false);

  return (
    <li className="border border-brand-burgundy/15 bg-brand-blush/15 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StarRating rating={review.rating} />
        <span className="text-[0.75rem] text-brand-mauve">{formatDate(review.createdAt)}</span>
      </div>
      {review.title && <h2 className="mt-3 text-[1.0625rem]">{review.title}</h2>}
      <p className="mt-2 text-[0.9375rem] leading-relaxed">{review.body}</p>
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-brand-mauve">
        <span className="text-brand-burgundy">{review.authorName}</span>
        <span className="inline-flex items-center gap-1">
          {review.verifiedPurchase && <PiSealCheckLight className="h-4 w-4" aria-hidden />}
          {review.verifiedPurchase ? t.verified : t.notVerified}
        </span>
        {product && (
          <span>
            {t.product}:{" "}
            <Link href={routes.admin.product(product.id)} className="underline underline-offset-4">
              {product.name}
            </Link>
          </span>
        )}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {review.status !== "aprovuar" && (
          <button type="button" onClick={() => setStatus(review.id, "aprovuar")} className={adminButton.primary}>
            {t.approve}
          </button>
        )}
        {review.status === "ne_pritje" && (
          <button type="button" onClick={() => setStatus(review.id, "refuzuar")} className={adminButton.outline}>
            {t.reject}
          </button>
        )}
        {review.status === "aprovuar" && (
          <button type="button" onClick={() => setStatus(review.id, "refuzuar")} className={adminButton.outline}>
            {t.unpublish}
          </button>
        )}
      </div>

      {review.status === "aprovuar" && (
        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            setReply(review.id, reply);
            setSaved(true);
          }}
        >
          <label className="block text-[0.8125rem]">
            {t.reply}
            <textarea
              value={reply}
              onChange={(e) => {
                setReplyText(e.target.value);
                setSaved(false);
              }}
              rows={2}
              className="mt-1 block w-full border border-brand-burgundy/30 bg-brand-cream px-3 py-2 text-[0.875rem] focus:border-brand-burgundy focus:outline-none"
            />
          </label>
          <div className="mt-2 flex items-center gap-3">
            <button type="submit" className={adminButton.outline}>
              {t.replySave}
            </button>
            <span role="status" className="text-[0.75rem] text-brand-mauve">
              {saved ? sq.admin.common.saved : ""}
            </span>
          </div>
        </form>
      )}
    </li>
  );
}

/** /admin/vleresimet: approve / reject customer reviews and reply publicly. */
export function ReviewsPage() {
  const reviews = useAdminStore((s) => s.reviews);
  const [tab, setTab] = useState<ReviewStatus>("ne_pritje");
  const shown = reviews.filter((r) => r.status === tab).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div>
      <AdminPageHeader title={t.title} />
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label={t.title}>
        {TABS.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={tab === s}
            onClick={() => setTab(s)}
            className={`h-9 border px-3 text-[0.8125rem] ${tab === s ? "border-brand-burgundy bg-brand-burgundy text-brand-cream" : "border-brand-burgundy/25 hover:border-brand-burgundy"}`}
          >
            {t.tabs[s]} ({reviews.filter((r) => r.status === s).length})
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="text-[0.9375rem] text-brand-mauve">{t.empty}</p>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {shown.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </ul>
      )}
    </div>
  );
}
