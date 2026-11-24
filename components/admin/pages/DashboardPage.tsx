"use client";

import Link from "next/link";
import { useState } from "react";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatPrice } from "@/lib/format";
import { useAuth } from "@/hooks/useAuth";
import { shopConfig } from "@/lib/config";
import { useAdminStore } from "@/store/admin";
import { AdminPageHeader, Panel } from "../ui";
import { NotificationList } from "../NotificationList";
import { OrdersTable } from "./OrdersPage";

const t = sq.admin.dashboard;
const DAY = 24 * 60 * 60 * 1000;

function Kpi({ label, value, href, highlight }: { label: string; value: string | number; href: string; highlight?: boolean }) {
  return (
    <Link
      href={href}
      className={`block border p-5 transition-colors hover:border-brand-burgundy ${highlight ? "border-brand-burgundy bg-brand-blush/50" : "border-brand-burgundy/15 bg-brand-blush/15"}`}
    >
      <span className="block text-[0.75rem] text-brand-mauve">{label}</span>
      <span className="mt-2 block text-[1.75rem] leading-none">{value}</span>
    </Link>
  );
}

/** /admin: what needs attention today + the live notification feed. */
export function DashboardPage() {
  const { user } = useAuth();
  const orders = useAdminStore((s) => s.orders);
  const products = useAdminStore((s) => s.products);
  const reviews = useAdminStore((s) => s.reviews);
  // Start of the 30-day window, fixed when the page opens.
  const [since] = useState(() => Date.now() - 30 * DAY);

  const live = orders.filter((o) => o.status !== "e_anuluar");
  const newOrders = orders.filter((o) => o.status === "e_re").length;
  const toShip = orders.filter((o) => o.status === "e_re" || o.status === "ne_pergatitje").length;
  const codPending = live.filter((o) => o.paymentMethod === "para_ne_dore" && o.paymentStatus === "ne_pritje").length;
  const revenue30 = live.filter((o) => new Date(o.createdAt).getTime() >= since).reduce((sum, o) => sum + o.total, 0);
  // Sizes (not products) at or below the threshold: a product with one low size is still sellable.
  const lowStock = products.filter((p) => p.isPublished).flatMap((p) => p.variants).filter((v) => v.stock <= shopConfig.lowStockThreshold).length;
  const recent = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
  const pendingReviews = reviews.filter((r) => r.status === "ne_pritje").length;

  return (
    <div>
      <AdminPageHeader title={t.title} intro={user ? t.greeting(user.firstName) : undefined} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi label={t.kpis.newOrders} value={newOrders} href={routes.admin.orders} highlight={newOrders > 0} />
        <Kpi label={t.kpis.toShip} value={toShip} href={routes.admin.shipping} />
        <Kpi label={t.kpis.codPending} value={codPending} href={`${routes.admin.orders}?filtri=para-pa-paguar`} />
        <Kpi label={t.kpis.revenue30} value={formatPrice(revenue30)} href={routes.admin.orders} />
        <Kpi label={t.kpis.lowStock} value={lowStock} href={`${routes.admin.stock}?ulet=1`} highlight={lowStock > 0} />
        <Kpi label={t.kpis.pendingReviews} value={pendingReviews} href={routes.admin.reviews} highlight={pendingReviews > 0} />
      </div>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Panel
          title={t.recentOrders}
          actions={
            <Link href={routes.admin.orders} className="label text-[0.625rem] underline underline-offset-4">
              {t.allOrders}
            </Link>
          }
        >
          <OrdersTable orders={recent} />
        </Panel>
        <Panel title={sq.admin.notifications.title}>
          <NotificationList limit={8} />
        </Panel>
      </div>
    </div>
  );
}
