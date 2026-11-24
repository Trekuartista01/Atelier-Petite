import { z } from "zod";
import { emailField, phoneField } from "./auth";

/** Checkout step 1: where to send the confirmation and who the courier calls. */
export const checkoutContactSchema = z.object({
  email: emailField,
  phone: phoneField,
});

export type CheckoutContactInput = z.infer<typeof checkoutContactSchema>;
