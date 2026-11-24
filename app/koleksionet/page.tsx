import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { CollectionsPage } from "@/components/pages/CollectionsPage";

export const metadata: Metadata = {
  title: sq.meta.collections.title,
  description: sq.meta.collections.description,
};

export default function Page() {
  return <CollectionsPage />;
}
