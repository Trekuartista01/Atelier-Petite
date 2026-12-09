"use client";

import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatPrice } from "@/lib/format";
import { formatShipping, shippingFee } from "@/lib/cart";
import { FreeShippingNote } from "./FreeShippingNote";
import { useShopSettings } from "@/components/providers/ShopSettings";
import { useHydrated } from "@/hooks/useHydrated";
import { selectCartCount, selectCartSubtotal, useCartStore } from "@/store/cart";
import { Drawer } from "@/components/ui/Drawer";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { CartLine } from "./CartLine";

/** Slide-in cart. Opened from the header and after "Shto në shportë". Mounted once in the root layout. */
export function CartDrawer() {
  const hydrated = useHydrated();
  const isOpen = useCartStore((s) => s.isOpen);
  const close = useCartStore((s) => s.closeCart);
  const items = useCartStore((s) => s.items);
  const count = useCartStore(selectCartCount);
  const subtotal = useCartStore(selectCartSubtotal);
  const shipping = shippingFee(subtotal, useShopSettings());

  const open = hydrated && isOpen;
  const empty = items.length === 0;

  return (
    <Drawer
      open={open}
      onClose={close}
      side="right"
      title={sq.cart.drawerTitle(count)}
      footer={
        !empty && (
          <div>
            <FreeShippingNote subtotal={subtotal} onShop={close} className="mb-4" />
            <dl className="space-y-1.5 text-[1.25rem]">
              <div className="flex items-baseline justify-between">
                <dt>{sq.cart.subtotal}</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt>{sq.cart.shippingCourier}</dt>
                <dd>{formatShipping(shipping)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-brand-burgundy/15 pt-2">
                <dt>{sq.cart.total}</dt>
                <dd className="text-[1.25rem]">{formatPrice(subtotal + shipping)}</dd>
              </div>
            </dl>
            <p className="mt-1 text-[1rem] text-brand-mauve">{sq.cart.totalNote}</p>
            <div className="mt-4 grid gap-2">
              <ButtonLink href={routes.checkout} onNavigate={close} className="w-full">
                {sq.cart.checkout}
              </ButtonLink>
              <ButtonLink href={routes.cart} onNavigate={close} variant="outline" className="w-full">
                {sq.cart.viewCart}
              </ButtonLink>
            </div>
          </div>
        )
      }
    >
      {empty ? (
        <div className="flex h-full flex-col items-center justify-center py-16 text-center">
          <p className="text-[1.375rem]">{sq.cart.empty}</p>
          <p className="mt-2 text-[1.25rem] text-brand-mauve">{sq.cart.emptyBody}</p>
          <ButtonLink href={routes.shop} onNavigate={close} className="mt-8">
            {sq.cart.continueShopping}
          </ButtonLink>
        </div>
      ) : (
        <ul className="divide-y divide-brand-burgundy/10">
          {items.map((item) => (
            <CartLine key={item.variantId} item={item} onNavigate={close} />
          ))}
        </ul>
      )}
    </Drawer>
  );
}
