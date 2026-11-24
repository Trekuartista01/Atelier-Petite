import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { SizeGuidePage } from "@/components/pages/InfoPages";

export const metadata: Metadata = {
  title: sq.meta.sizeGuide.title,
  description: sq.meta.sizeGuide.description,
};

export default function Page() {
  return <SizeGuidePage />;
}
