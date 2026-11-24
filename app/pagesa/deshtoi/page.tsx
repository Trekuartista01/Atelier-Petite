import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { CheckoutFailedPage } from "@/components/pages/CheckoutResultPages";

export const metadata: Metadata = {
  title: sq.meta.checkoutFailed.title,
  description: sq.meta.checkoutFailed.description,
  robots: { index: false },
};

export default function Page() {
  return <CheckoutFailedPage />;
}
