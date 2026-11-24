"use client";

import Link from "next/link";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatDate, formatPrice } from "@/lib/format";
import { useAdminStore } from "@/store/admin";
import type { Order } from "@/types/shop";
import { AdminPageHeader, FulfilmentBadge, Panel, adminButton } from "../ui";

const t = sq.admin.shipping;
const codDue = (o: Order) => (o.paymentMethod === "para_ne_dore" && o.paymentStatus === "ne_pritje" ? o.total : 0);

function ShipmentCard({ order }: { order: Order }) {
  const setOrderStatus = useAdminStore((s) => s.setOrderStatus);
  const a = order.shippingAddress;
  const due = codDue(order);
  const count = order.items.reduce((n, i) => n + i.quantity, 0);
  const next =
    order.status === "e_re"
      ? { status: "ne_pergatitje" as const, label: sq.admin.orders.detail.actions.prepare }
      : order.status === "ne_pergatitje"
        ? { status: "e_derguar" as const, label: sq.admin.orders.detail.actions.ship }
        : { status: "e_dorezuar" as const, label: sq.admin.orders.detail.actions.deliver };

  return (
    <li className="border border-brand-burgundy/15 bg-brand-cream p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href={routes.admin.order(order.id)} className="font-semibold underline-offset-4 hover:underline">
          {order.orderNumber}
        </Link>
        <FulfilmentBadge status={order.status} />
      </div>
      <address className="mt-3 text-[0.875rem] leading-relaxed not-italic">
        {a.fullName} ·{" "}
        <a href={`tel:${a.phone.replace(/\s/g, "")}`} className="underline underline-offset-4">
          {a.phone}
        </a>
        <br />
        {a.street}, {a.postalCode ? `${a.postalCode} ` : ""}
        {a.city}
      </address>
      {a.notes && <p className="mt-2 text-[0.8125rem] text-brand-mauve">{a.notes}</p>}
      <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[0.8125rem] text-brand-mauve">
        <span>{t.items(count)}</span>
        <span>{formatDate(order.createdAt)}</span>
        {order.trackingNumber && <span>{order.trackingNumber}</span>}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <span className={`px-2 py-1 text-[0.8125rem] ${due ? "bg-brand-pink/50 font-semibold" : "border border-brand-burgundy/20"}`}>
          {due ? t.collect(formatPrice(due)) : t.prepaid}
        </span>
        <button type="button" onClick={() => setOrderStatus(order.id, next.status)} className={adminButton.outline}>
          {next.label}
        </button>
      </div>
    </li>
  );
}

function Column({ title, orders, footer }: { title: string; orders: Order[]; footer?: string }) {
  return (
    <Panel title={`${title} (${orders.length})`}>
      {orders.length === 0 ? (
        <p className="py-4 text-[0.875rem] text-brand-mauve">{t.empty}</p>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <ShipmentCard key={o.id} order={o} />
          ))}
        </ul>
      )}
      {footer && <p className="mt-4 text-[0.875rem] font-semibold">{footer}</p>}
    </Panel>
  );
}

/** /admin/dergesat: what to hand to Express, what's on the road, and the cash the courier must collect. */
export function ShippingPage() {
  const orders = useAdminStore((s) => s.orders);
  const byDate = (a: Order, b: Order) => a.createdAt.localeCompare(b.createdAt);
  const toShip = orders.filter((o) => o.status === "e_re" || o.status === "ne_pergatitje").sort(byDate);
  const inTransit = orders.filter((o) => o.status === "e_derguar").sort(byDate);
  const codInTransit = inTransit.reduce((sum, o) => sum + codDue(o), 0);

  return (
    <div>
      <AdminPageHeader title={t.title} intro={t.intro} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Column title={t.toShip} orders={toShip} />
        <Column title={t.inTransit} orders={inTransit} footer={codInTransit ? t.codTotal(formatPrice(codInTransit)) : undefined} />
      </div>
    </div>
  );
}
