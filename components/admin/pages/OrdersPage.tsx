"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PiMagnifyingGlassLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatDate, formatPrice } from "@/lib/format";
import { normalizeSearch } from "@/lib/search";
import { useAdminStore } from "@/store/admin";
import type { Order, OrderStatus } from "@/types/shop";
import { AdminPageHeader, FulfilmentBadge, PaymentBadge } from "../ui";

const t = sq.admin.orders;
const STATUSES: OrderStatus[] = ["e_re", "ne_pergatitje", "e_derguar", "e_dorezuar", "e_anuluar"];
const COD_UNPAID = "para-pa-paguar";

/** Compact orders table (also used on the dashboard). Stacks into cards on small screens. */
export function OrdersTable({ orders }: { orders: Order[] }) {
  if (orders.length === 0) return <p className="py-6 text-[0.875rem] text-brand-mauve">{sq.admin.common.none}</p>;
  return (
    <div className="-mx-5 overflow-x-auto sm:mx-0">
      <table className="w-full min-w-[44rem] border-collapse text-left text-[0.875rem]">
        <thead>
          <tr className="border-b border-brand-burgundy/25 text-[0.625rem] tracking-[0.12em] uppercase">
            {[t.columns.number, t.columns.date, t.columns.customer, t.columns.total, t.columns.payment, t.columns.status].map((c) => (
              <th key={c} scope="col" className="px-3 py-2 font-semibold first:pl-5 sm:first:pl-0">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className={`border-b border-brand-burgundy/10 align-top hover:bg-brand-blush/30 ${o.status === "e_re" ? "bg-brand-blush/20" : ""}`}>
              <th scope="row" className="px-3 py-3 font-normal first:pl-5 sm:first:pl-0">
                <Link href={routes.admin.order(o.id)} className="font-semibold underline-offset-4 hover:underline">
                  {o.orderNumber}
                </Link>
              </th>
              <td className="px-3 py-3 whitespace-nowrap text-brand-mauve">{formatDate(o.createdAt)}</td>
              <td className="px-3 py-3">
                {o.shippingAddress.fullName}
                <span className="block text-[0.75rem] text-brand-mauve">{o.shippingAddress.city}</span>
              </td>
              <td className="px-3 py-3 whitespace-nowrap">{formatPrice(o.total)}</td>
              <td className="px-3 py-3">
                <PaymentBadge method={o.paymentMethod} status={o.paymentStatus} />
              </td>
              <td className="px-3 py-3">
                <FulfilmentBadge status={o.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** /admin/porosite: all orders with status tabs, a cash-on-delivery filter and search. Filters live in the URL. */
export function OrdersPage() {
  const router = useRouter();
  const params = useSearchParams();
  const orders = useAdminStore((s) => s.orders);
  const status = params.get("statusi") as OrderStatus | null;
  const filter = params.get("filtri");
  const query = params.get("q") ?? "";

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "q") next.delete(key === "statusi" ? "filtri" : "statusi");
    const qs = next.toString();
    router.replace(qs ? `${routes.admin.orders}?${qs}` : routes.admin.orders, { scroll: false });
  };

  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const shown = orders
    .filter((o) => (status ? o.status === status : true))
    .filter((o) => (filter === COD_UNPAID ? o.paymentMethod === "para_ne_dore" && o.paymentStatus === "ne_pritje" && o.status !== "e_anuluar" : true))
    .filter((o) => {
      if (!terms.length) return true;
      const hay = normalizeSearch(`${o.orderNumber} ${o.shippingAddress.fullName} ${o.contactPhone} ${o.contactEmail} ${o.shippingAddress.city}`);
      return terms.every((term) => hay.includes(term));
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const tabs: { key: string; label: string; active: boolean; onClick: () => void }[] = [
    { key: "all", label: t.filters.all, active: !status && !filter, onClick: () => router.replace(query ? `${routes.admin.orders}?q=${encodeURIComponent(query)}` : routes.admin.orders) },
    ...STATUSES.map((s) => ({
      key: s,
      label: `${sq.account.orderStatus[s]} (${orders.filter((o) => o.status === s).length})`,
      active: status === s,
      onClick: () => setParam("statusi", s),
    })),
    { key: COD_UNPAID, label: t.filters.codUnpaid, active: filter === COD_UNPAID, onClick: () => setParam("filtri", COD_UNPAID) },
  ];

  return (
    <div>
      <AdminPageHeader title={t.title} intro={t.count(shown.length)} />
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label={t.columns.status}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              aria-pressed={tab.active}
              onClick={tab.onClick}
              className={`h-9 shrink-0 border px-3 text-[0.8125rem] whitespace-nowrap ${tab.active ? "border-brand-burgundy bg-brand-burgundy text-brand-cream" : "border-brand-burgundy/25 hover:border-brand-burgundy"}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <label className="relative block lg:w-72">
          <span className="sr-only">{sq.admin.common.search}</span>
          <PiMagnifyingGlassLight className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" aria-hidden />
          <input
            type="search"
            defaultValue={query}
            onChange={(e) => setParam("q", e.target.value || null)}
            placeholder={t.searchPlaceholder}
            className="h-10 w-full border border-brand-burgundy/30 bg-brand-cream pr-3 pl-9 text-[0.875rem] focus:border-brand-burgundy focus:outline-none"
          />
        </label>
      </div>
      <OrdersTable orders={shown} />
    </div>
  );
}
