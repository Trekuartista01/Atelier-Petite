"use client";

import Link from "next/link";
import { PiArrowLeftLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatDate, formatPrice } from "@/lib/format";
import { useAuth } from "@/hooks/useAuth";
import type { Order } from "@/types/shop";
import { PaymentInfo, PaymentStatusBadge, StatusBadge, StatusTimeline } from "@/components/account/OrderStatus";
import { ProductImage } from "@/components/product/ProductImage";

const t = sq.account.orders;

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="eyebrow mb-4 text-[0.6875rem]">{title}</h3>
      {children}
    </section>
  );
}

export function OrderDetailPage({ order }: { order: Order }) {
  const { user } = useAuth();

  // Mock data is per demo user; a different signed-in user must not see it.
  if (order.userId !== user?.id) {
    return (
      <div className="py-10">
        <p className="text-brand-mauve">{t.empty}</p>
        <Link href={routes.orders} className="label link-underline mt-6 inline-block text-[0.6875rem]">
          {t.back}
        </Link>
      </div>
    );
  }

  const a = order.shippingAddress;

  return (
    <div>
      <Link href={routes.orders} className="label inline-flex items-center gap-2 text-[0.6875rem] text-brand-mauve hover:text-brand-burgundy">
        <PiArrowLeftLight className="h-4 w-4" aria-hidden />
        {t.back}
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-brand-burgundy/15 pb-5">
        <div>
          <h2 className="text-[1.75rem] leading-tight lg:text-[2.25rem]">
            {t.number} {order.orderNumber}
          </h2>
          <p className="mt-2 text-[0.875rem] text-brand-mauve">{t.placedOn(formatDate(order.createdAt))}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
        <div className="space-y-12">
          <Block title={t.products}>
            <ul className="divide-y divide-brand-burgundy/10 border-y border-brand-burgundy/10">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-5">
                  <Link href={routes.product(item.productSlug)} className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden" tabIndex={-1} aria-hidden>
                    <ProductImage src={item.image} alt="" sizes="80px" />
                  </Link>
                  <div className="flex min-w-0 flex-1 justify-between gap-4">
                    <div>
                      <Link href={routes.product(item.productSlug)} className="hover:underline">
                        {item.productName}
                      </Link>
                      <p className="mt-1 text-[0.8125rem] text-brand-mauve">
                        {sq.cart.size}: {item.sizeLabel} · {t.quantity(item.quantity)}
                      </p>
                    </div>
                    <p className="shrink-0">{formatPrice(item.unitPrice * item.quantity)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <dl className="mt-5 ml-auto max-w-xs space-y-2 text-[0.9375rem]">
              <div className="flex justify-between">
                <dt>{sq.cart.subtotal}</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>
                  {sq.cart.shipping} <span className="text-[0.8125rem] text-brand-mauve">({t.courier})</span>
                </dt>
                <dd>{formatPrice(order.shippingFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-brand-burgundy/20 pt-3 text-lg">
                <dt>{sq.cart.total}</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </Block>

          <div className="grid gap-10 sm:grid-cols-2">
            <Block title={t.shippingTo}>
              <address className="text-[0.9375rem] leading-relaxed not-italic">
                {a.fullName}
                <br />
                {a.street}
                <br />
                {a.postalCode ? `${a.postalCode} ` : ""}
                {a.city}
                {a.notes && <span className="mt-2 block text-[0.8125rem] text-brand-mauve">{a.notes}</span>}
              </address>
            </Block>
            <Block title={t.contact}>
              <p className="text-[0.9375rem] leading-relaxed">
                {order.contactEmail}
                <br />
                {order.contactPhone}
              </p>
            </Block>
          </div>
        </div>

        <aside className="space-y-10">
          <Block title={t.timeline}>
            <StatusTimeline order={order} />
          </Block>
          <Block title={t.payment}>
            <PaymentInfo order={order} />
          </Block>
          <p className="text-[0.8125rem] text-brand-mauve">
            <Link href={routes.contact} className="underline underline-offset-4 hover:text-brand-burgundy">
              {t.help}
            </Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
