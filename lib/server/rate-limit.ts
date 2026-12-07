import "server-only";
import { headers } from "next/headers";
import { createSupabaseAdminClient } from "@/lib/server/supabase-admin";

/*
 * Rate limiting for this app's own endpoints, counted in Postgres (public.rate_limit_hit), so the
 * limit holds across all serverless instances. Sign-in, sign-up and reset e-mails are limited by
 * Supabase Auth itself (Auth → Rate Limits + Turnstile), because the browser calls Auth directly.
 *
 * Fails open (allows the request) when the service-role key is missing or the counter errors:
 * a broken limiter must not take checkout down. RLS and the Auth limits still apply either way.
 */

export const LIMITS = {
  placeOrder: { limit: 10, windowSeconds: 10 * 60 },
  resetPassword: { limit: 5, windowSeconds: 15 * 60 },
  deleteAccount: { limit: 3, windowSeconds: 60 * 60 },
  accountWrite: { limit: 30, windowSeconds: 60 },
} as const;

export type LimitName = keyof typeof LIMITS;

/** The caller's IP as Vercel reports it (x-forwarded-for's first entry is set by Vercel's edge). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/**
 * Counts one hit against `name` for `subject` (a user id, or the IP when logged out).
 * Returns false when the caller is over the limit.
 */
export async function rateLimit(name: LimitName, subject?: string): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) return true;
  const { limit, windowSeconds } = LIMITS[name];
  const key = `${name}:${subject ?? `ip:${await clientIp()}`}`;
  const { data, error } = await supabase.rpc("rate_limit_hit", { p_key: key, p_limit: limit, p_window_seconds: windowSeconds });
  if (error) {
    console.error("rate_limit_unavailable", error.message);
    return true;
  }
  return data === true;
}
