import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { SearchPage } from "@/components/pages/SearchPage";

export const metadata: Metadata = {
  title: sq.meta.search.title,
  description: sq.meta.search.description,
  robots: { index: false, follow: true },
};

export default function Page({ searchParams }: PageProps<"/kerko">) {
  return <SearchPage searchParams={searchParams} />;
}
