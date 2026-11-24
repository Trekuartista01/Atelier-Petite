import { mockSettings } from "@/lib/mock/settings";
import type { ShopSettings } from "@/types/shop";

/*
 * Shop settings (shipping fee, countries, Apple Pay flag).
 *
 * Exposed synchronously because client components (cart drawer, cart, checkout) need them,
 * and `@/lib/data` (index) pulls in server-only cached reads. Client components import from
 * "@/lib/data/settings" directly. Milestone 2: load the Supabase row in the root layout and
 * provide it to the client; keep this shape.
 */
export const shopSettings: ShopSettings = mockSettings;

export async function getShopSettings(): Promise<ShopSettings> {
  return shopSettings;
}
