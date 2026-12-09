import { sq } from "@/content/sq";
import { formatPrice } from "@/lib/format";
import type { PaymentMethod, ShopSettings } from "@/types/shop";

type ShippingSettings = Pick<ShopSettings, "shippingFee" | "freeShippingThreshold">;

/**
 * Shipping fee in cents: the settings fee, or 0 once the subtotal reaches freeShippingThreshold.
 * Shared by cart, checkout and order summaries. The values come from the settings row (useShopSettings on the
 * client, getShopSettings on the server); place_order() applies the same rule to the same row, so the
 * total the shopper sees is the total charged.
 */
export function shippingFee(subtotal: number, settings: ShippingSettings): number {
  if (subtotal <= 0) return 0;
  const free = settings.freeShippingThreshold;
  return free != null && subtotal >= free ? 0 : settings.shippingFee;
}

/** How much more the cart needs for free shipping (cents); 0 when it already ships free or there is no threshold. */
export function amountToFreeShipping(subtotal: number, settings: ShippingSettings): number {
  const free = settings.freeShippingThreshold;
  if (free == null || settings.shippingFee === 0) return 0;
  return Math.max(0, free - subtotal);
}

/** A shipping amount for display: "Falas" when free. */
export const formatShipping = (cents: number) => (cents === 0 ? sq.cart.free : formatPrice(cents));

/** Payment options in checkout display order. Cash on delivery only while card payments are off. */
export function availablePaymentMethods(settings: Pick<ShopSettings, "cardPaymentsEnabled" | "applePayEnabled">): PaymentMethod[] {
  if (!settings.cardPaymentsEnabled) return ["para_ne_dore"];
  return settings.applePayEnabled ? ["kartele", "apple_pay", "para_ne_dore"] : ["kartele", "para_ne_dore"];
}
