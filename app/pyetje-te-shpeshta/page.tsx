import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { FaqPage } from "@/components/pages/InfoPages";

export const metadata: Metadata = {
  title: sq.meta.faq.title,
  description: sq.meta.faq.description,
};

export default function Page() {
  return <FaqPage />;
}
