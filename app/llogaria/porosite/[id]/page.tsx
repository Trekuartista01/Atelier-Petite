import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sq } from "@/content/sq";
import { getMyOrder } from "@/lib/account/orders";
import { OrderDetailPage } from "@/components/pages/account/OrderDetailPage";

export const metadata: Metadata = {
  title: sq.meta.orderDetail.title,
  description: sq.meta.orderDetail.description,
  robots: { index: false },
};

/** Behind the account session check (see app/llogaria/layout.tsx): exempt from instant-navigation validation. */
export const instant = false;

export default async function Page({ params }: PageProps<"/llogaria/porosite/[id]">) {
  const { id } = await params;
  // getMyOrder() runs requireUser() itself. Someone else's order id gives the same 404 as an unknown one.
  const order = await getMyOrder(id);
  if (!order) notFound();
  return <OrderDetailPage order={order} />;
}
