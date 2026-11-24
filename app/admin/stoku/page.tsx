import type { Metadata } from "next";
import { Suspense } from "react";
import { sq } from "@/content/sq";
import { StockPage } from "@/components/admin/pages/StockPage";

export const metadata: Metadata = { title: sq.admin.stock.title };

export default function Page() {
  return (
    <Suspense>
      <StockPage />
    </Suspense>
  );
}
