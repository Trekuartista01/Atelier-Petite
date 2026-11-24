"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * false during SSR and the hydration render, true afterwards.
 * Use it to render localStorage-backed values (cart count, wishlist, consent)
 * without hydration mismatches.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
