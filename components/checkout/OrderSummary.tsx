import { sq } from "@/content/sq";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "@/components/product/ProductImage";

export interface SummaryLine {
  key: string;
  name: string;
  sizeLabel: string;
  image: string;
  unitPrice: number;
  quantity: number;
}

interface OrderSummaryProps {
  lines: SummaryLine[];
  subtotal: number;
  shipping: number;
  total: number;
}

/** Read-only order lines + totals. Used in the checkout sidebar and on the success page. */
export function OrderSummary({ lines, subtotal, shipping, total }: OrderSummaryProps) {
  return (
    <div>
      <ul className="divide-y divide-brand-burgundy/10">
        {lines.map((line) => (
          <li key={line.key} className="flex gap-4 py-4 first:pt-0">
            <div className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden bg-brand-blush/40">
              <ProductImage src={line.image} alt="" sizes="64px" />
            </div>
            <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[0.9375rem] leading-snug">{line.name}</p>
                <p className="mt-1 text-[0.8125rem] text-brand-mauve">
                  {sq.cart.size}: {line.sizeLabel} · {sq.checkout.quantity(line.quantity)}
                </p>
              </div>
              <p className="shrink-0 text-[0.9375rem]">{formatPrice(line.unitPrice * line.quantity)}</p>
            </div>
          </li>
        ))}
      </ul>
      <dl className="mt-5 space-y-3 border-t border-brand-burgundy/15 pt-5 text-[0.9375rem]">
        <div className="flex justify-between">
          <dt>{sq.cart.subtotal}</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>{sq.cart.shippingCourier}</dt>
          <dd>{formatPrice(shipping)}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-brand-burgundy/20 pt-4 text-lg">
          <dt>{sq.cart.total}</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>
      <p className="mt-2 text-[0.75rem] text-brand-mauve">{sq.cart.totalNote}</p>
    </div>
  );
}
