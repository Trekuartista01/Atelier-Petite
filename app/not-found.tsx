import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { NotFoundPage } from "@/components/pages/NotFoundPage";

export const metadata: Metadata = {
  title: sq.meta.notFound.title,
  description: sq.meta.notFound.description,
};

export default function NotFound() {
  return <NotFoundPage />;
}
