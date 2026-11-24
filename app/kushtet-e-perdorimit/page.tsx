import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { TermsPage } from "@/components/pages/InfoPages";

export const metadata: Metadata = {
  title: sq.meta.terms.title,
  description: sq.meta.terms.description,
};

export default function Page() {
  return <TermsPage />;
}
