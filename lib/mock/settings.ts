import type { ShopSettings } from "@/types/shop";

export const mockSettings: ShopSettings = {
  shippingFee: 300,
  freeShippingThreshold: 5000,
  currency: "EUR",
  countries: ["XK"],
  // Launch: cash on delivery only. Card (Raiffeisen, via Zana's checkout) comes later.
  cardPaymentsEnabled: false,
  applePayEnabled: false,
};
