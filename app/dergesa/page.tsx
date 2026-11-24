import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { ShippingPage } from "@/components/pages/InfoPages";

export const metadata: Metadata = {
  title: sq.meta.shipping.title,
  description: sq.meta.shipping.description,
};

export default function Page() {
  return <ShippingPage />;
}
