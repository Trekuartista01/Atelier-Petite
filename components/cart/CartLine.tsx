"use client";

import Link from "next/link";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatPrice } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import type { CartItem } from "@/types/shop";
import { ProductImage } from "@/components/product/ProductImage";
import { QuantityStepper } from "@/components/ui/QuantityStepper";

/** One cart line; used in the drawer and on /shporta. */
export function CartLine({ item, onNavigate, size = "sm" }: { item: CartItem; onNavigate?: () => void; size?: "sm" | "lg" }) {
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const href = routes.product(item.slug);

  return (
    <li className="flex gap-4 py-5 sm:gap-5">
      <Link
        href={href}
        onNavigate={onNavigate}
        tabIndex={-1}
        aria-hidden
        className={`relative aspect-[3/4] shrink-0 overflow-hidden bg-brand-blush/40 ${size === "lg" ? "w-24 sm:w-32" : "w-20 sm:w-24"}`}
      >
        <ProductImage src={item.image} alt="" sizes="128px" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={href} onNavigate={onNavigate} className={`leading-snug hover:underline ${size === "lg" ? "text-[1.25rem] sm:text-[1.25rem]" : "text-[1.25rem]"}`}>
              {item.name}
            </Link>
            <p className="mt-1 text-[1.25rem] text-brand-mauve">
              {sq.cart.size}: {item.sizeLabel}
            </p>
          </div>
          <p className="shrink-0 text-[1.25rem]">{formatPrice(item.unitPrice * item.quantity)}</p>
        </div>

        {item.quantity > 1 && (
          <p className="mt-1 text-[1rem] text-brand-mauve">
            {formatPrice(item.unitPrice)} / {sq.cart.each}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <QuantityStepper
            size="sm"
            value={item.quantity}
            max={item.maxQuantity}
            onChange={(q) => setQuantity(item.variantId, q)}
            label={sq.cart.quantityFor(item.name)}
          />
          <button
            type="button"
            onClick={() => removeItem(item.variantId)}
            aria-label={sq.cart.removeItem(item.name, item.sizeLabel)}
            className="label link-underline text-[0.8125rem]"
          >
            {sq.cart.remove}
          </button>
        </div>
      </div>
    </li>
  );
}
