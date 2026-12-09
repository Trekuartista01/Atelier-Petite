import { cacheLife, cacheTag } from "next/cache";
import { CATALOGUE_TAG, fetchSettings } from "./source";
import type { ShopSettings } from "@/types/shop";

/*
 * Shop settings (shipping fee, countries, card / Apple Pay flags): the public.settings row, edited in
 * Zana's admin. Server components call getShopSettings(); client components read the same value through
 * useShopSettings() (components/providers/ShopSettings.tsx), filled in by the root layout.
 * Cached like the catalogue; POST /api/revalidate clears it.
 */
export async function getShopSettings(): Promise<ShopSettings> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  // "hours" like the catalogue: the revalidate-settings webhook clears it as soon as the row changes. A
  // shorter life ("minutes") made the root layout refetch the row during prerendering ("Blocking Route").
  cacheLife("hours");
  return fetchSettings();
}
