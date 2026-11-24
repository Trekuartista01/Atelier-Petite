import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { PrivacyPage } from "@/components/pages/InfoPages";

export const metadata: Metadata = {
  title: sq.meta.privacy.title,
  description: sq.meta.privacy.description,
};

export default function Page() {
  return <PrivacyPage />;
}
