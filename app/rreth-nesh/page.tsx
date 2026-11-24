import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { AboutPage } from "@/components/pages/AboutPage";

export const metadata: Metadata = {
  title: sq.meta.about.title,
  description: sq.meta.about.description,
};

export default function Page() {
  return <AboutPage />;
}
