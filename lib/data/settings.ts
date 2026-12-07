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
  cacheLife("minutes");
  return fetchSettings();
}
