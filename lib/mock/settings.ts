import type { ShopSettings } from "@/types/shop";

export const mockSettings: ShopSettings = {
  // TODO(client): fee from Express agreement.
  shippingFee: 300,
  currency: "EUR",
  countries: ["XK"],
  applePayEnabled: false,
};
