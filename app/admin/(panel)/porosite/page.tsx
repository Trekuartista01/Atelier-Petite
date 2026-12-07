import type { Metadata } from "next";
import { Suspense } from "react";
import { sq } from "@/content/sq";
import { OrdersPage } from "@/components/admin/pages/OrdersPage";

export const metadata: Metadata = { title: sq.admin.orders.title };

export default function Page() {
  return (
    <Suspense>
      <OrdersPage />
    </Suspense>
  );
}
