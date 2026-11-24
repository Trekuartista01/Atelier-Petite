import { z } from "zod";
import { sq } from "@/content/sq";
import { emailField, nameField, optionalPhoneField } from "./auth";

const v = sq.validation;

export const CONTACT_SUBJECTS = sq.contact.form.subjects;

/** Contact form. Shared with the server route in Milestone 2. */
export const contactSchema = z.object({
  name: nameField.max(120, { error: v.tooLong }),
  email: emailField,
  phone: optionalPhoneField,
  subject: z.enum(CONTACT_SUBJECTS, { error: v.subject }),
  orderNumber: z.string().trim().max(32, { error: v.tooLong }),
  message: z.string().trim().min(10, { error: v.messageMin }).max(2000, { error: v.tooLong }),
  consent: z.boolean().refine((x) => x, { error: v.consent }),
});

export type ContactInput = z.infer<typeof contactSchema>;
