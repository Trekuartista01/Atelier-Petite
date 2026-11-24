import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { ExchangesPage } from "@/components/pages/InfoPages";

export const metadata: Metadata = {
  title: sq.meta.exchanges.title,
  description: sq.meta.exchanges.description,
};

export default function Page() {
  return <ExchangesPage />;
}
