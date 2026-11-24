import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { CheckoutSuccessPage } from "@/components/pages/CheckoutResultPages";

export const metadata: Metadata = {
  title: sq.meta.checkoutSuccess.title,
  description: sq.meta.checkoutSuccess.description,
  robots: { index: false },
};

export default function Page() {
  return <CheckoutSuccessPage />;
}
