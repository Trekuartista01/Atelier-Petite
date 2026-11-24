import { cacheLife } from "next/cache";
import { mockReviews } from "@/lib/mock/reviews";
import type { Review } from "@/types/shop";

/*
 * Public review reads: APPROVED reviews only. Milestone 2: Supabase query (RLS already hides
 * non-approved rows from the public); new reviews are inserted with status "ne_pritje".
 */

export interface ReviewSummary {
  average: number;
  count: number;
  /** Count per star, index 0 = 1 star … index 4 = 5 stars. */
  distribution: [number, number, number, number, number];
}

export async function getProductReviews(productId: string): Promise<Review[]> {
  "use cache";
  cacheLife("hours");
  return mockReviews
    .filter((r) => r.productId === productId && r.status === "aprovuar")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function summarizeReviews(reviews: Pick<Review, "rating">[]): ReviewSummary {
  const distribution: ReviewSummary["distribution"] = [0, 0, 0, 0, 0];
  for (const r of reviews) distribution[Math.min(5, Math.max(1, r.rating)) - 1]++;
  const count = reviews.length;
  const average = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
  return { average, count, distribution };
}
