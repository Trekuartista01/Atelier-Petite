import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { CartPage } from "@/components/pages/CartPage";

export const metadata: Metadata = {
  title: sq.meta.cart.title,
  description: sq.meta.cart.description,
  robots: { index: false },
};

export default function Page() {
  return <CartPage />;
}
