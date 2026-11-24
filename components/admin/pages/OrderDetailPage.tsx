"use client";

import Link from "next/link";
import { useState } from "react";
import { useParams } from "next/navigation";
import { PiArrowLeftLight, PiPrinterLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatDate, formatPrice } from "@/lib/format";
import { useAdminStore } from "@/store/admin";
import type { OrderStatus } from "@/types/shop";
import { StatusTimeline } from "@/components/account/OrderStatus";
import { ProductImage } from "@/components/product/ProductImage";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AdminPageHeader, FulfilmentBadge, Panel, PaymentBadge, adminButton } from "../ui";

const t = sq.admin.orders.detail;

/** Next fulfilment step offered as the primary action. */
const NEXT: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  e_re: { status: "ne_pergatitje", label: t.actions.prepare },
  ne_pergatitje: { status: "e_derguar", label: t.actions.ship },
  e_derguar: { status: "e_dorezuar", label: t.actions.deliver },
};

type Dialog = "cancel" | "cod" | "refund" | null;

/** /admin/porosite/[id] */
export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const order = useAdminStore((s) => s.orders.find((o) => o.id === id));
  const setOrderStatus = useAdminStore((s) => s.setOrderStatus);
  const setPaymentStatus = useAdminStore((s) => s.setPaymentStatus);
  const setTrackingNumber = useAdminStore((s) => s.setTrackingNumber);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [tracking, setTracking] = useState<string | null>(null);
  const [trackingSaved, setTrackingSaved] = useState(false);

  if (!order) {
    return (
      <div>
        <p className="text-brand-mauve">{sq.admin.common.notFound}</p>
        <Link href={routes.admin.orders} className={`${adminButton.quiet} mt-4`}>
          {t.back}
        </Link>
      </div>
    );
  }

  const next = NEXT[order.status];
  const a = order.shippingAddress;
  const codUnpaid = order.paymentMethod === "para_ne_dore" && order.paymentStatus === "ne_pritje";
  const trackingValue = tracking ?? order.trackingNumber ?? "";

  return (
    <div>
      <Link href={routes.admin.orders} className={`${adminButton.quiet} -ml-2 mb-2 print:hidden`}>
        <PiArrowLeftLight className="h-4 w-4" aria-hidden />
        {t.back}
      </Link>
      <AdminPageHeader
        title={`${sq.account.orders.number} ${order.orderNumber}`}
        intro={sq.account.orders.placedOn(formatDate(order.createdAt))}
        actions={
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <FulfilmentBadge status={order.status} />
            <PaymentBadge method={order.paymentMethod} status={order.paymentStatus} />
            <button type="button" onClick={() => window.print()} className={adminButton.outline}>
              <PiPrinterLight className="h-4 w-4" aria-hidden />
              {sq.admin.common.print}
            </button>
          </div>
        }
      />

      {/* Primary actions */}
      {(next || codUnpaid) && order.status !== "e_anuluar" && (
        <div className="mb-6 flex flex-wrap gap-2 print:hidden">
          {next && (
            <button type="button" onClick={() => setOrderStatus(order.id, next.status)} className={adminButton.primary}>
              {next.label}
            </button>
          )}
          {codUnpaid && (
            <button type="button" onClick={() => setDialog("cod")} className={adminButton.outline}>
              {t.actions.confirmCod}
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <Panel title={t.items}>
            <ul className="divide-y divide-brand-burgundy/10">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-3 first:pt-0">
                  <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden bg-brand-blush/40 print:hidden">
                    <ProductImage src={item.image} alt="" sizes="56px" />
                  </div>
                  <div className="flex min-w-0 flex-1 justify-between gap-4">
                    <div>
                      <p>{item.productName}</p>
                      <p className="mt-0.5 text-[0.8125rem] text-brand-mauve">
                        {sq.cart.size}: {item.sizeLabel} · {sq.account.orders.quantity(item.quantity)} · {formatPrice(item.unitPrice)}
                      </p>
                    </div>
                    <p className="shrink-0">{formatPrice(item.unitPrice * item.quantity)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <dl className="mt-4 ml-auto max-w-xs space-y-1.5 border-t border-brand-burgundy/15 pt-4 text-[0.9375rem]">
              <div className="flex justify-between">
                <dt>{sq.cart.subtotal}</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>{sq.cart.shippingCourier}</dt>
                <dd>{formatPrice(order.shippingFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-brand-burgundy/20 pt-2 text-lg">
                <dt>{sq.cart.total}</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </Panel>

          <div className="grid gap-6 md:grid-cols-2">
            <Panel title={t.customer}>
              <p className="text-[0.9375rem] leading-relaxed">
                {a.fullName}
                <br />
                <a href={`mailto:${order.contactEmail}`} className="underline underline-offset-4">
                  {order.contactEmail}
                </a>
                <br />
                <a href={`tel:${order.contactPhone.replace(/\s/g, "")}`} className="underline underline-offset-4">
                  {order.contactPhone}
                </a>
              </p>
            </Panel>
            <Panel title={t.shipping}>
              <dl className="space-y-3 text-[0.9375rem] leading-relaxed">
                <div>
                  <dt className="text-[0.75rem] text-brand-mauve">{t.courier}</dt>
                  <dd>
                    {sq.checkout.delivery.courier} · {formatPrice(order.shippingFee)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.75rem] text-brand-mauve">{t.address}</dt>
                  <dd>
                    <address className="not-italic">
                      {a.street}
                      <br />
                      {a.postalCode ? `${a.postalCode} ` : ""}
                      {a.city}, Kosovë
                      <br />
                      {a.phone}
                    </address>
                  </dd>
                </div>
                {a.notes && (
                  <div>
                    <dt className="text-[0.75rem] text-brand-mauve">{t.notes}</dt>
                    <dd>{a.notes}</dd>
                  </div>
                )}
              </dl>
              <form
                className="mt-4 flex gap-2 print:hidden"
                onSubmit={(e) => {
                  e.preventDefault();
                  setTrackingNumber(order.id, trackingValue);
                  setTracking(null);
                  setTrackingSaved(true);
                }}
              >
                <label className="min-w-0 flex-1">
                  <span className="mb-1 block text-[0.75rem] text-brand-mauve">{t.tracking}</span>
                  <input
                    value={trackingValue}
                    onChange={(e) => {
                      setTracking(e.target.value);
                      setTrackingSaved(false);
                    }}
                    className="h-10 w-full border border-brand-burgundy/30 bg-brand-cream px-3 text-[0.875rem] focus:border-brand-burgundy focus:outline-none"
                  />
                </label>
                <button type="submit" className={`${adminButton.outline} self-end`}>
                  {t.trackingSave}
                </button>
              </form>
              <p role="status" className="mt-1 text-[0.75rem] text-brand-mauve">
                {trackingSaved ? sq.admin.common.saved : ""}
              </p>
            </Panel>
          </div>
        </div>

        <div className="space-y-6">
          <Panel title={t.fulfilment}>
            <StatusTimeline order={order} />
            {order.status !== "e_anuluar" && order.status !== "e_dorezuar" && (
              <button type="button" onClick={() => setDialog("cancel")} className={`${adminButton.quiet} mt-4 -ml-2 print:hidden`}>
                {t.actions.cancel}
              </button>
            )}
          </Panel>
          <Panel title={t.payment}>
            <p className="text-[0.9375rem]">{sq.payment.methods[order.paymentMethod]}</p>
            <div className="mt-2">
              <PaymentBadge method={order.paymentMethod} status={order.paymentStatus} />
            </div>
            {order.paidAt && <p className="mt-2 text-[0.8125rem] text-brand-mauve">{t.paidAt(formatDate(order.paidAt))}</p>}
            {codUnpaid && order.status !== "e_anuluar" && (
              <p className="mt-3 bg-brand-pink/40 px-3 py-2 text-[0.875rem]">{t.codToCollect(formatPrice(order.total))}</p>
            )}
            {order.paymentStatus === "e_paguar" && (
              <button type="button" onClick={() => setDialog("refund")} className={`${adminButton.quiet} mt-3 -ml-2 print:hidden`}>
                {t.actions.markRefunded}
              </button>
            )}
          </Panel>
        </div>
      </div>

      <ConfirmDialog
        open={dialog === "cancel"}
        title={t.cancelConfirm.title}
        body={t.cancelConfirm.body}
        confirmLabel={t.cancelConfirm.confirm}
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          setOrderStatus(order.id, "e_anuluar");
          setDialog(null);
        }}
      />
      <ConfirmDialog
        open={dialog === "cod"}
        title={t.codConfirm.title}
        body={t.codConfirm.body(formatPrice(order.total))}
        confirmLabel={t.codConfirm.confirm}
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          setPaymentStatus(order.id, "e_paguar");
          setDialog(null);
        }}
      />
      <ConfirmDialog
        open={dialog === "refund"}
        title={t.refundConfirm.title}
        body={t.refundConfirm.body}
        confirmLabel={t.refundConfirm.confirm}
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          setPaymentStatus(order.id, "e_rimbursuar");
          setDialog(null);
        }}
      />
    </div>
  );
}
