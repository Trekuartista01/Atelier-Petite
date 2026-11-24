import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { getDemoAccount } from "@/lib/data";
import { CheckoutPage } from "@/components/pages/CheckoutPage";

export const metadata: Metadata = {
  title: sq.meta.checkout.title,
  description: sq.meta.checkout.description,
  robots: { index: false },
};

export default async function Page() {
  return <CheckoutPage demo={await getDemoAccount()} />;
}
