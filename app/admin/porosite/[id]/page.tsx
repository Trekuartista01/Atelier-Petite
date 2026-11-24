import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { AdminOrderDetailPage } from "@/components/admin/pages/OrderDetailPage";

export const metadata: Metadata = { title: sq.admin.orders.title };

// The order id is read client-side (useParams): Milestone 1 orders live in the browser store.
export default function Page() {
  return <AdminOrderDetailPage />;
}
