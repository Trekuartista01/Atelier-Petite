import { PiCheckLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { formatDate } from "@/lib/format";
import type { Order, OrderStatus, PaymentStatus } from "@/types/shop";

/** The normal fulfilment path; cancelled is a terminal side-state. Payment is tracked separately (PaymentStatus). */
const FLOW: OrderStatus[] = ["e_re", "ne_pergatitje", "e_derguar", "e_dorezuar"];

const badge = "inline-flex h-7 items-center px-3 text-[0.625rem] tracking-[0.14em] whitespace-nowrap uppercase";

/** Fulfilment status badge. */
export function StatusBadge({ status }: { status: OrderStatus }) {
  const tone =
    status === "e_dorezuar"
      ? "bg-brand-burgundy text-brand-cream"
      : status === "e_anuluar"
        ? "border border-brand-burgundy/30 text-brand-burgundy/70"
        : "bg-brand-blush text-brand-burgundy";
  return <span className={`${badge} ${tone}`}>{sq.account.orderStatus[status]}</span>;
}

/** Payment status badge: outlined, so it reads as secondary to the fulfilment badge. */
export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const tone =
    status === "e_paguar"
      ? "border border-brand-burgundy/40 text-brand-burgundy"
      : status === "deshtoi"
        ? "border border-brand-mauve text-brand-mauve"
        : "border border-dashed border-brand-burgundy/35 text-brand-burgundy/75";
  return <span className={`${badge} ${tone}`}>{sq.payment.status[status]}</span>;
}

/** Payment method + payment status, shown next to the fulfilment timeline. */
export function PaymentInfo({ order }: { order: Pick<Order, "paymentMethod" | "paymentStatus"> }) {
  const t = sq.account.orders;
  return (
    <dl className="space-y-4 text-[0.9375rem]">
      <div>
        <dt className="text-[0.75rem] text-brand-mauve">{t.paymentMethod}</dt>
        <dd className="mt-1">{sq.payment.methods[order.paymentMethod]}</dd>
      </div>
      <div>
        <dt className="text-[0.75rem] text-brand-mauve">{t.paymentStatus}</dt>
        <dd className="mt-1.5">
          <PaymentStatusBadge status={order.paymentStatus} />
        </dd>
      </div>
    </dl>
  );
}

/** Vertical timeline of an order's fulfilment history. */
export function StatusTimeline({ order }: { order: Order }) {
  const reached = new Map(order.statusHistory.map((e) => [e.status, e.at]));
  const terminal = order.status === "e_anuluar";
  // Show the flow up to where it stopped; for cancelled orders append that state.
  const steps: OrderStatus[] = terminal ? [...FLOW.filter((s) => reached.has(s)), order.status] : FLOW;
  const currentIndex = steps.indexOf(order.status);

  return (
    <ol className="relative">
      {steps.map((step, i) => {
        const done = i <= currentIndex;
        const at = reached.get(step);
        const last = i === steps.length - 1;
        return (
          <li key={step} className="relative flex gap-4 pb-7 last:pb-0" aria-current={step === order.status ? "step" : undefined}>
            {!last && (
              <span aria-hidden className={`absolute top-6 left-[11px] h-[calc(100%-1.25rem)] w-px ${i < currentIndex ? "bg-brand-burgundy" : "bg-brand-burgundy/20"}`} />
            )}
            <span
              aria-hidden
              className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                done ? "border-brand-burgundy bg-brand-burgundy text-brand-cream" : "border-brand-burgundy/30 bg-brand-cream"
              }`}
            >
              {done && <PiCheckLight className="h-3.5 w-3.5" />}
            </span>
            <div className="-mt-0.5">
              <p className={done ? "text-[0.9375rem]" : "text-[0.9375rem] text-brand-burgundy/45"}>{sq.account.orderStatus[step]}</p>
              {at && <p className="mt-0.5 text-[0.75rem] text-brand-mauve">{formatDate(at)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
