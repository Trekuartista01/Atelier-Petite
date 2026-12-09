"use client";

import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatPrice } from "@/lib/format";
import { formatShipping, shippingFee } from "@/lib/cart";
import { FreeShippingNote } from "@/components/cart/FreeShippingNote";
import { useShopSettings } from "@/components/providers/ShopSettings";
import { useHydrated } from "@/hooks/useHydrated";
import { selectCartCount, selectCartSubtotal, useCartStore } from "@/store/cart";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { PageHeader } from "@/components/ui/PageHeader";
import { CartLine } from "@/components/cart/CartLine";

/** /shporta: full cart. Client-only data (localStorage), so it waits for hydration before deciding "empty". */
export function CartPage() {
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const count = useCartStore(selectCartCount);
  const subtotal = useCartStore(selectCartSubtotal);
  // Free from the settings threshold up (shippingFee).
  const shipping = shippingFee(subtotal, useShopSettings());
  const total = subtotal + shipping;

  return (
    <>
      <PageHeader title={sq.cart.title} intro={hydrated && count > 0 ? sq.cart.items(count) : undefined} />
      <div style={{ "--intro-delay": "0.1s" } as React.CSSProperties} className="intro container-site pb-20 lg:pb-28">
        {!hydrated ? (
          <div aria-hidden className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
            <div className="h-64 animate-pulse bg-brand-blush/40" />
            <div className="h-64 animate-pulse bg-brand-blush/40" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-[1.375rem]">{sq.cart.empty}</p>
            <p className="mt-2 text-[1.25rem] text-brand-mauve">{sq.cart.emptyBody}</p>
            <ButtonLink href={routes.shop} className="mt-8">
              {sq.cart.continueShopping}
            </ButtonLink>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_27rem] xl:gap-24">
            <section aria-label={sq.cart.title}>
              <ul className="divide-y divide-brand-burgundy/10 border-y border-brand-burgundy/15">
                {items.map((item) => (
                  <CartLine key={item.variantId} item={item} size="lg" />
                ))}
              </ul>
              <ButtonLink href={routes.shop} variant="outline" className="mt-8 max-sm:w-full">
                {sq.cart.continueShopping}
              </ButtonLink>
            </section>

            <aside aria-labelledby="cart-summary-title" className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
              <div className="bg-brand-blush/50 p-6 sm:p-8">
                <h2 id="cart-summary-title" className="eyebrow text-[1rem]">
                  {sq.cart.summary}
                </h2>
                <FreeShippingNote subtotal={subtotal} className="mt-5" />
                <dl className="mt-6 space-y-3 text-[1.25rem]">
                  <div className="flex justify-between">
                    <dt>{sq.cart.subtotal}</dt>
                    <dd>{formatPrice(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>{sq.cart.shippingCourier}</dt>
                    <dd>{formatShipping(shipping)}</dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-brand-burgundy/20 pt-4 text-[1.25rem]">
                    <dt>{sq.cart.total}</dt>
                    <dd>{formatPrice(total)}</dd>
                  </div>
                </dl>
                <p className="mt-2 text-[1rem] text-brand-mauve">{sq.cart.totalNote}</p>
                <ButtonLink href={routes.checkout} className="mt-6 w-full">
                  {sq.cart.checkout}
                </ButtonLink>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
