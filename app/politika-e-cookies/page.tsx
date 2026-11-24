import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { CookiePolicyPage } from "@/components/pages/InfoPages";

export const metadata: Metadata = {
  title: sq.meta.cookies.title,
  description: sq.meta.cookies.description,
};

export default function Page() {
  return <CookiePolicyPage />;
}
