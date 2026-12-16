import "server-only";
import { headers } from "next/headers";
import { createSupabaseAdminClient } from "@/lib/server/supabase-admin";

/*
 * Rate limiting for this app's own endpoints. Sign-in, sign-up and reset e-mails are limited by
 * Supabase Auth itself (Auth → Rate Limits + Turnstile, see SUPABASE_SETUP.md), because the browser
 * calls Auth directly with the public key: a limit here could simply be skipped.
 *
 * Two counters, never none:
 *  1. Postgres (public.rate_limit_hit): one shared count across every serverless instance. Primary.
 *  2. In-memory, per instance: used whenever (1) is unavailable (service-role key missing, database
 *     error, timeout). Weaker, since each instance counts on its own, but the endpoint stays limited
 *     instead of going unlimited, and checkout keeps working.
 */

export const LIMITS = {
  placeOrder: { limit: 10, windowSeconds: 10 * 60 },
  /** Guest checkout, per IP. Not lower: mobile networks put many shoppers behind one IP. */
  guestOrder: { limit: 10, windowSeconds: 10 * 60 },
  /** Guest checkout, per phone number (normalised). */
  guestOrderPhone: { limit: 3, windowSeconds: 60 * 60 },
  resetPassword: { limit: 5, windowSeconds: 15 * 60 },
  deleteAccount: { limit: 3, windowSeconds: 60 * 60 },
  accountWrite: { limit: 30, windowSeconds: 60 },
  /** Google / email-link returns (/auth/callback), per IP. */
  authCallback: { limit: 20, windowSeconds: 10 * 60 },
  /** Wishlist drawer product lookups, per IP. */
  wishlistLookup: { limit: 60, windowSeconds: 60 },
  /** Cart price/stock refresh (/api/shporta), per IP. */
  cartLookup: { limit: 60, windowSeconds: 60 },
  /** Wrong secret on /api/revalidate or the order webhook, per IP (correct calls are never counted). */
  badSecret: { limit: 10, windowSeconds: 15 * 60 },
} as const;

export type LimitName = keyof typeof LIMITS;

/** How long to wait for the database counter before falling back to memory. */
const DB_TIMEOUT_MS = 1500;

/** The caller's IP as Vercel reports it (x-forwarded-for's first entry is set by Vercel's edge). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/* ------------------------------ In-memory fallback ------------------------------ */

const MAX_KEYS = 10_000;
const memory = new Map<string, { windowStart: number; hits: number }>();

function memoryHit(key: string, limit: number, windowSeconds: number): boolean {
  const now = Date.now();
  const windowStart = Math.floor(now / (windowSeconds * 1000)) * windowSeconds * 1000;
  const entry = memory.get(key);
  if (!entry || entry.windowStart !== windowStart) {
    if (memory.size >= MAX_KEYS) {
      // Drop finished windows first; if every key is live, drop the oldest insertions.
      for (const [k, v] of memory) if (v.windowStart < windowStart) memory.delete(k);
      for (const k of memory.keys()) {
        if (memory.size < MAX_KEYS) break;
        memory.delete(k);
      }
    }
    memory.set(key, { windowStart, hits: 1 });
    return 1 <= limit;
  }
  entry.hits += 1;
  return entry.hits <= limit;
}

/* --------------------------------- Database counter -------------------------------- */

let warnedNoKey = false;

async function databaseHit(key: string, limit: number, windowSeconds: number): Promise<boolean | null> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    if (!warnedNoKey) {
      warnedNoKey = true;
      console.error("rate_limit: SUPABASE_SERVICE_ROLE_KEY missing, using the per-instance memory counter");
    }
    return null;
  }
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), DB_TIMEOUT_MS));
  const call = supabase
    .rpc("rate_limit_hit", { p_key: key, p_limit: limit, p_window_seconds: windowSeconds })
    .then(({ data, error }) => {
      if (error) {
        console.error("rate_limit: database counter failed, using memory", error.message);
        return null;
      }
      return data === true;
    });
  const result = await Promise.race([call, timeout]);
  if (result === null) return null;
  return result;
}

/**
 * Counts one hit against `name` for `subject` (a user id, or the IP when logged out).
 * Returns false when the caller is over the limit.
 */
export async function rateLimit(name: LimitName, subject?: string): Promise<boolean> {
  const { limit, windowSeconds } = LIMITS[name];
  const key = `${name}:${subject ?? `ip:${await clientIp()}`}`;
  // The memory counter always counts too, so a request that falls back mid-window still sees earlier hits.
  const local = memoryHit(key, limit, windowSeconds);
  const shared = await databaseHit(key, limit, windowSeconds).catch(() => null);
  return shared ?? local;
}
