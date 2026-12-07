import { getShopSettings } from "@/lib/data/settings";
import { ShopSettingsClientProvider } from "./ShopSettings";

/** Reads the settings row (cached) and makes it available to client components via useShopSettings(). */
export async function ShopSettingsProvider({ children }: { children: React.ReactNode }) {
  const settings = await getShopSettings();
  return <ShopSettingsClientProvider value={settings}>{children}</ShopSettingsClientProvider>;
}
