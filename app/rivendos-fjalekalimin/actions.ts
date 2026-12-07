"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { routes } from "@/lib/routes";
import { RECOVERY_COOKIE } from "@/lib/auth/constants";
import { getCurrentUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/server/rate-limit";
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/validation/auth";

export type ResetPasswordError = "invalid" | "expired" | "weak" | "same" | "tooMany" | "generic";

/**
 * Sets a new password, only inside a recovery session: the user arrived through a valid recovery
 * link (/auth/callback set RECOVERY_COOKIE for this user id). Then signs out every other session
 * and goes to the account. Returns an error code instead when it can't.
 */
export async function resetPasswordAction(input: ResetPasswordInput): Promise<{ error: ResetPasswordError }> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return { error: "invalid" };

  const cookieStore = await cookies();
  const user = await getCurrentUser();
  if (!user || cookieStore.get(RECOVERY_COOKIE)?.value !== user.id) return { error: "expired" };
  if (!(await rateLimit("resetPassword", user.id))) return { error: "tooMany" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "generic" };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "same_password") return { error: "same" };
    if (error.code === "weak_password") return { error: "weak" };
    if (error.code === "reauthentication_needed" || error.status === 401) return { error: "expired" };
    return { error: "generic" };
  }

  // Anyone else holding a session for this account (e.g. whoever knew the old password) is logged out.
  await supabase.auth.signOut({ scope: "others" });
  cookieStore.delete(RECOVERY_COOKIE);
  redirect(routes.account);
}
