"use client";

import Link from "next/link";
import { PiCheckCircleLight, PiTruckLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatPrice } from "@/lib/format";
import { amountToFreeShipping, shippingFee } from "@/lib/cart";
import { useShopSettings } from "@/components/providers/ShopSettings";

/**
 * Above the cart totals: a highlighted card with how much more gives free shipping and a bar filling up to the
 * threshold (or, once reached, that shipping is free). Nothing without a threshold or an empty cart.
 * `onShop` (drawer): the "keep shopping" link also closes the drawer.
 */
export function FreeShippingNote({ subtotal, className = "", onShop }: { subtotal: number; className?: string; onShop?: () => void }) {
  const settings = useShopSettings();
  const threshold = settings.freeShippingThreshold;
  if (threshold == null || threshold <= 0 || settings.shippingFee === 0 || subtotal <= 0) return null;
  const left = amountToFreeShipping(subtotal, settings);
  const free = shippingFee(subtotal, settings) === 0;
  const progress = Math.min(100, Math.round((subtotal / threshold) * 100));

  return (
    <div role="status" aria-live="polite" className={`border border-brand-burgundy/25 bg-brand-blush px-4 py-3.5 text-brand-burgundy ${className}`}>
      <div className="flex items-start gap-3">
        {free ? (
          <PiCheckCircleLight aria-hidden className="mt-0.5 h-6 w-6 shrink-0" />
        ) : (
          <PiTruckLight aria-hidden className="mt-0.5 h-6 w-6 shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[1.1875rem] leading-snug">
            {free ? (
              <strong className="font-semibold">{sq.cart.freeShippingReached}</strong>
            ) : (
              <>
                {sq.cart.freeShippingLeft.before} <strong className="font-semibold whitespace-nowrap">{formatPrice(left)}</strong>{" "}
                {sq.cart.freeShippingLeft.after}
              </>
            )}
          </p>
          <div
            aria-hidden
            className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-brand-cream"
          >
            <div className="h-full rounded-full bg-brand-burgundy transition-[width] duration-500 ease-out" style={{ width: `${progress}%` }} />
          </div>
          {!free && (
            <Link href={routes.shop} onClick={onShop} className="label link-underline mt-2.5 inline-block text-[0.75rem] font-semibold">
              {sq.cart.freeShippingLeft.cta}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
