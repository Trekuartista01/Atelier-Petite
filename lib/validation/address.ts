import { z } from "zod";
import { sq } from "@/content/sq";
import { KOSOVO_CITIES } from "@/lib/cities";
import { nameField, phoneField } from "./auth";

const v = sq.validation;

/** Shipping address (account address book + checkout). Validated again on the server (app/llogaria/actions.ts). */
export const addressSchema = z.object({
  fullName: nameField.max(120, { error: v.tooLong }),
  phone: phoneField,
  city: z.enum(KOSOVO_CITIES, { error: v.city }),
  street: z.string().trim().min(5, { error: v.street }).max(160, { error: v.tooLong }),
  postalCode: z
    .string()
    .trim()
    .max(10, { error: v.tooLong })
    .refine((p) => p === "" || /^\d{5}$/.test(p), { error: v.required }),
  notes: z.string().trim().max(300, { error: v.tooLong }),
  isDefault: z.boolean(),
});

/** Guest checkout: the same address, typed for one order and never saved. */
export const guestAddressSchema = addressSchema.omit({ isDefault: true });

export type AddressInput = z.infer<typeof addressSchema>;
