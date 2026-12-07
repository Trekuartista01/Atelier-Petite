import type { PaymentMethod, ShopSettings } from "@/types/shop";

/**
 * Shipping fee in cents. A flat fee (courier: Express) applies to every order; there is no free shipping.
 * Shared by cart, checkout and order summaries. The fee comes from the settings row (useShopSettings on the
 * client, getShopSettings on the server); place_order() charges the same row's fee.
 */
export function shippingFee(subtotal: number, settings: Pick<ShopSettings, "shippingFee">): number {
  return subtotal > 0 ? settings.shippingFee : 0;
}

/** Payment options in checkout display order. Cash on delivery only while card payments are off. */
export function availablePaymentMethods(settings: Pick<ShopSettings, "cardPaymentsEnabled" | "applePayEnabled">): PaymentMethod[] {
  if (!settings.cardPaymentsEnabled) return ["para_ne_dore"];
  return settings.applePayEnabled ? ["kartele", "apple_pay", "para_ne_dore"] : ["kartele", "para_ne_dore"];
}
