import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { AddressesPage } from "@/components/pages/account/AddressesPage";

export const metadata: Metadata = {
  title: sq.meta.addresses.title,
  description: sq.meta.addresses.description,
  robots: { index: false },
};

export default function Page() {
  return <AddressesPage />;
}
