"use client";

import { useEffect } from "react";
import type { CartLineStatus } from "@/app/api/shporta/route";
import { useCartStore } from "@/store/cart";

/**
 * Brings a saved cart up to date once per visit: lines whose product is no longer for sale (or sold out)
 * are dropped, prices follow the catalogue and quantities are lowered to the stock. Without this a cart
 * kept in the browser for days could show old prices and only fail at the last checkout step.
 */
export function CartSync() {
  useEffect(() => {
    const sync = () => {
      const items = useCartStore.getState().items;
      if (items.length === 0) return;
      const ids = items.map((i) => i.variantId).join(",");
      fetch(`/api/shporta?v=${encodeURIComponent(ids)}`)
        .then((res) => (res.ok ? (res.json() as Promise<CartLineStatus[]>) : null))
        .then((lines) => {
          if (lines) useCartStore.getState().reconcile(lines);
        })
        .catch(() => {});
    };
    if (useCartStore.persist.hasHydrated()) sync();
    return useCartStore.persist.onFinishHydration(sync);
  }, []);
  return null;
}
