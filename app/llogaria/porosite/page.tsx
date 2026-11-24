import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { getDemoAccount, getOrders } from "@/lib/data";
import { OrdersPage } from "@/components/pages/account/OrdersPage";

export const metadata: Metadata = {
  title: sq.meta.orders.title,
  description: sq.meta.orders.description,
  robots: { index: false },
};

export default async function Page() {
  // Milestone 1: the demo user's orders; Milestone 2 reads the session user on the server.
  const { user } = await getDemoAccount();
  return <OrdersPage orders={await getOrders(user.id)} />;
}
