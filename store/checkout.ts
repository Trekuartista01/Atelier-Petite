"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Order } from "@/types/shop";

/*
 * The order just created by placeOrderAction (app/pagesa/actions.ts), kept so /pagesa/sukses can show it
 * (sessionStorage: survives a refresh, not a new tab). The order itself lives in the orders table.
 */
interface CheckoutState {
  lastOrder: Order | null;
  /** The cart still has to be emptied (done by the success page, after the checkout is off-screen). */
  pendingClear: boolean;
  /** Bumped once per completed order; keys the checkout so the next one starts fresh. */
  completed: number;
  placeOrder: (order: Order) => void;
  /** Returns true exactly once per placed order. */
  finalize: () => boolean;
}

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set, get) => ({
      lastOrder: null,
      pendingClear: false,
      completed: 0,
      placeOrder: (order) => set({ lastOrder: order, pendingClear: true }),
      finalize: () => {
        if (!get().pendingClear) return false;
        set((s) => ({ pendingClear: false, completed: s.completed + 1 }));
        return true;
      },
    }),
    { name: "ap-last-order", version: 1, storage: createJSONStorage(() => sessionStorage) },
  ),
);
