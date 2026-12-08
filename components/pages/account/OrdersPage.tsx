"use client";

import Link from "next/link";
import { PiArrowRightLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatDate, formatPrice } from "@/lib/format";
import type { Order } from "@/types/shop";
import { AccountSection } from "@/components/account/AccountShell";
import { PaymentStatusBadge, StatusBadge } from "@/components/account/OrderStatus";
import { ButtonLink } from "@/components/ui/ButtonLink";

const t = sq.account.orders;

/** Order history. `orders` are the signed-in user's own, read on the server (lib/account/orders.ts). */
export function OrdersPage({ orders: mine }: { orders: Order[] }) {

  return (
    <AccountSection title={t.title}>
      {mine.length === 0 ? (
        <div className="py-10">
          <p className="text-[1.25rem] text-brand-mauve">{t.empty}</p>
          <ButtonLink href={routes.shop} className="mt-6">
            {sq.cart.continueShopping}
          </ButtonLink>
        </div>
      ) : (
        <ul className="divide-y divide-brand-burgundy/10 border-b border-brand-burgundy/10">
          {mine.map((o) => {
            const count = o.items.reduce((n, i) => n + i.quantity, 0);
            return (
              <li key={o.id}>
                <Link href={routes.order(o.id)} className="group grid gap-3 py-6 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <p className="text-[1.25rem]">
                      <span className="sr-only">{t.number} </span>
                      {o.orderNumber}
                    </p>
                    <StatusBadge status={o.status} />
                    <PaymentStatusBadge status={o.paymentStatus} />
                    <span className="text-[1.25rem] text-brand-mauve">{sq.payment.methods[o.paymentMethod]}</span>
                  </div>
                  <div className="flex items-center justify-between gap-6 text-[1.25rem] sm:justify-end">
                    <span className="text-brand-mauve">{formatDate(o.createdAt)}</span>
                    <span className="text-brand-mauve">{t.items(count)}</span>
                    <span>{formatPrice(o.total)}</span>
                    <PiArrowRightLight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" aria-label={t.view} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </AccountSection>
  );
}
