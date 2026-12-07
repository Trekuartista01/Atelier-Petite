import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { getMyOrders } from "@/lib/account/orders";
import { OrdersPage } from "@/components/pages/account/OrdersPage";

export const metadata: Metadata = {
  title: sq.meta.orders.title,
  description: sq.meta.orders.description,
  robots: { index: false },
};

export default async function Page() {
  // getMyOrders() runs requireUser() itself: the layout guard alone does not keep a page's
  // server data out of the response (Next renders pages separately from layouts).
  return <OrdersPage orders={await getMyOrders()} />;
}
