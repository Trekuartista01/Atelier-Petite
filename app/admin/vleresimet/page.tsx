import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { ReviewsPage } from "@/components/admin/pages/ReviewsPage";

export const metadata: Metadata = { title: sq.admin.reviews.title };

export default function Page() {
  return <ReviewsPage />;
}
