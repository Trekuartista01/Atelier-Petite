"use client";

import { createContext, useContext } from "react";
import type { ShopSettings } from "@/types/shop";

/*
 * The settings row for client components (cart, checkout, product page). The root layout reads it on the
 * server (getShopSettings) and passes it in, so the client never needs its own database call.
 */
const ShopSettingsContext = createContext<ShopSettings | null>(null);

export function ShopSettingsClientProvider({ value, children }: { value: ShopSettings; children: React.ReactNode }) {
  return <ShopSettingsContext.Provider value={value}>{children}</ShopSettingsContext.Provider>;
}

export function useShopSettings(): ShopSettings {
  const settings = useContext(ShopSettingsContext);
  if (!settings) throw new Error("useShopSettings outside ShopSettingsProvider (app/layout.tsx)");
  return settings;
}
