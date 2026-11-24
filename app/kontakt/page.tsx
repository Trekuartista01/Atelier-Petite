import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { ContactPage } from "@/components/pages/ContactPage";

export const metadata: Metadata = {
  title: sq.meta.contact.title,
  description: sq.meta.contact.description,
};

export default function Page() {
  return <ContactPage />;
}
