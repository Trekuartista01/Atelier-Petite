import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sq } from "@/content/sq";
import { getDemoAccount, getOrderById, getOrders } from "@/lib/data";
import { OrderDetailPage } from "@/components/pages/account/OrderDetailPage";

export const metadata: Metadata = {
  title: sq.meta.orderDetail.title,
  description: sq.meta.orderDetail.description,
  robots: { index: false },
};

export async function generateStaticParams() {
  const { user } = await getDemoAccount();
  const orders = await getOrders(user.id);
  return orders.map((o) => ({ id: o.id }));
}

export default async function Page({ params }: PageProps<"/llogaria/porosite/[id]">) {
  const { id } = await params;
  const { user } = await getDemoAccount();
  const order = await getOrderById(user.id, id);
  if (!order) notFound();
  return <OrderDetailPage order={order} />;
}
