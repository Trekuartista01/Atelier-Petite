import { shopSettings } from "@/lib/data/settings";

/**
 * Shipping fee in cents. A flat fee (courier: Express) applies to every order; there is no free shipping.
 * Shared by cart, checkout and order summaries.
 */
export function shippingFee(subtotal: number): number {
  return subtotal > 0 ? shopSettings.shippingFee : 0;
}
