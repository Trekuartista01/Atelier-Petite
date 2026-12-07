import { z } from "zod";
import { sq } from "@/content/sq";

/*
 * Auth & profile schemas. Used by the forms and again on the server (app/llogaria/actions.ts,
 * app/rivendos-fjalekalimin/actions.ts).
 * Messages are Albanian, from content/sq.ts.
 */

const v = sq.validation;

export const emailField = z.string().trim().min(1, { error: v.required }).pipe(z.email({ error: v.email })).pipe(z.string().max(254));

export const passwordField = z
  .string()
  .min(8, { error: v.passwordMin })
  .max(128, { error: v.tooLong })
  .refine((p) => /[A-Za-zËëÇç]/.test(p) && /\d/.test(p), { error: v.passwordWeak });

export const nameField = z.string().trim().min(2, { error: v.nameMin }).max(60, { error: v.tooLong });

/** Kosovo numbers: +383 / 00383 / 0 followed by 8 digits (spaces and dashes allowed). */
export const phoneField = z
  .string()
  .trim()
  .min(1, { error: v.required })
  .refine((p) => /^(\+383|00383|0)\d{8}$/.test(p.replace(/[\s-]/g, "")), { error: v.phone });

export const optionalPhoneField = z
  .string()
  .trim()
  .refine((p) => p === "" || /^(\+383|00383|0)\d{8}$/.test(p.replace(/[\s-]/g, "")), { error: v.phone });

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, { error: v.required }),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    firstName: nameField,
    lastName: nameField,
    email: emailField,
    phone: optionalPhoneField,
    password: passwordField,
    confirmPassword: z.string().min(1, { error: v.required }),
    acceptTerms: z.boolean().refine((x) => x, { error: v.terms }),
  })
  .refine((d) => d.password === d.confirmPassword, { error: v.passwordMismatch, path: ["confirmPassword"] });
export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({ email: emailField });
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: passwordField,
    confirmPassword: z.string().min(1, { error: v.required }),
  })
  .refine((d) => d.password === d.confirmPassword, { error: v.passwordMismatch, path: ["confirmPassword"] });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const profileSchema = z.object({
  firstName: nameField,
  lastName: nameField,
  email: emailField,
  phone: optionalPhoneField,
});
export type ProfileInput = z.infer<typeof profileSchema>;
