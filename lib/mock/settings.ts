import type { ShopSettings } from "@/types/shop";

export const mockSettings: ShopSettings = {
  // TODO(client): fee from Express agreement.
  shippingFee: 300,
  currency: "EUR",
  countries: ["XK"],
  // Launch: cash on delivery only. Card (Raiffeisen, via Zana's checkout) comes later.
  cardPaymentsEnabled: false,
  applePayEnabled: false,
};
