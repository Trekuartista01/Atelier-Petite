import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { ShippingPage } from "@/components/admin/pages/ShippingPage";

export const metadata: Metadata = { title: sq.admin.shipping.title };

export default function Page() {
  return <ShippingPage />;
}
