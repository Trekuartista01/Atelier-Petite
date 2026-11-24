import { sq } from "@/content/sq";
import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/types/shop";

/* Small shared building blocks for the admin CMS (same brand tokens, denser layout). */

export function AdminPageHeader({ title, intro, actions }: { title: string; intro?: string; actions?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-brand-burgundy/15 pb-5">
      <div>
        <h1 className="text-[1.75rem] leading-tight lg:text-[2.25rem]">{title}</h1>
        {intro && <p className="mt-2 text-[0.875rem] text-brand-mauve">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({ title, children, className = "", actions }: { title?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={`min-w-0 border border-brand-burgundy/15 bg-brand-blush/15 p-5 sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="eyebrow text-[0.6875rem]">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export const adminButton = {
  primary:
    "label inline-flex h-10 items-center justify-center gap-2 bg-brand-burgundy px-4 text-[0.6875rem] font-semibold text-brand-cream transition-colors hover:bg-brand-mauve disabled:cursor-not-allowed disabled:opacity-50",
  outline:
    "label inline-flex h-10 items-center justify-center gap-2 border border-brand-burgundy/40 px-4 text-[0.6875rem] font-semibold transition-colors hover:border-brand-burgundy hover:bg-brand-burgundy hover:text-brand-cream disabled:cursor-not-allowed disabled:opacity-50",
  quiet: "label inline-flex h-10 items-center gap-2 px-2 text-[0.6875rem] text-brand-mauve underline-offset-4 hover:text-brand-burgundy hover:underline",
};

const badge = "inline-flex h-6 items-center px-2 text-[0.625rem] tracking-[0.12em] whitespace-nowrap uppercase";

export function FulfilmentBadge({ status }: { status: OrderStatus }) {
  const tone =
    status === "e_re"
      ? "bg-brand-burgundy text-brand-cream"
      : status === "e_anuluar"
        ? "border border-brand-burgundy/30 text-brand-burgundy/60 line-through"
        : status === "e_dorezuar"
          ? "border border-brand-burgundy/40"
          : "bg-brand-blush";
  return <span className={`${badge} ${tone}`}>{sq.account.orderStatus[status]}</span>;
}

export function PaymentBadge({ method, status }: { method: PaymentMethod; status: PaymentStatus }) {
  const tone =
    status === "e_paguar"
      ? "border border-brand-burgundy/40"
      : status === "deshtoi"
        ? "border border-brand-mauve text-brand-mauve"
        : "border border-dashed border-brand-burgundy/50 bg-brand-pink/40";
  return (
    <span className={`${badge} ${tone}`}>
      {sq.payment.methods[method]} · {sq.payment.status[status]}
    </span>
  );
}

/** Euro string → cents ("24,90" / "24.90" → 2490). NaN when invalid. */
export function parseEuros(input: string): number {
  const n = Number(input.replace(/\s|€/g, "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN;
}

/** Cents → editable euro string (2490 → "24,90"). */
export const centsToInput = (cents: number | undefined) => (cents == null ? "" : (cents / 100).toFixed(2).replace(".", ","));
