import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { CheckoutPage } from "@/components/pages/CheckoutPage";

export const metadata: Metadata = {
  title: sq.meta.checkout.title,
  description: sq.meta.checkout.description,
  robots: { index: false },
};

export default function Page() {
  return <CheckoutPage />;
}
