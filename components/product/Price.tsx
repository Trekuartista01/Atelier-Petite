import { sq } from "@/content/sq";
import { formatPrice } from "@/lib/format";
import { isOnSale } from "@/lib/product";

interface PriceProps {
  price: number;
  salePrice?: number;
  className?: string;
}

/** Price, or sale price + struck-through original. Amounts in euro cents. */
export function Price({ price, salePrice, className = "" }: PriceProps) {
  if (isOnSale({ price, salePrice })) {
    return (
      <p className={`flex flex-wrap items-baseline gap-x-2 ${className}`}>
        <span className="sr-only">{sq.product.priceNow}:</span>
        <span className="text-brand-mauve">{formatPrice(salePrice!)}</span>
        <span className="sr-only">{sq.product.priceWas}:</span>
        <s className="text-[0.9em] text-brand-burgundy/50">{formatPrice(price)}</s>
      </p>
    );
  }
  return <p className={className}>{formatPrice(price)}</p>;
}
