/*
 * This site's /admin is retired: Zana's admin (its own Vercel project, e.g. https://admin.atelierpetite.shop)
 * is the only admin. The code stays for now, but in production it can't be reached:
 *  - proxy.ts sends /admin and /admin/* to NEXT_PUBLIC_ADMIN_URL, or answers 404 when that is empty;
 *  - requireAdmin() (lib/auth/server.ts) answers 404 too, so the pages and their server actions stay off
 *    even if the proxy is bypassed.
 * `next dev` keeps it reachable for reference. The database side (is_admin(), is_admin_mfa(), RLS,
 * triggers) is untouched: Zana's admin relies on it.
 */

/** True only in `next dev`. Production and Vercel previews (NODE_ENV=production) never serve this admin. */
export const localAdminEnabled = process.env.NODE_ENV !== "production";

/** Zana's admin, if configured: an absolute https URL (http only for localhost). Anything else is ignored. */
export function externalAdminUrl(): URL | null {
  const raw = process.env.NEXT_PUBLIC_ADMIN_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    return url.protocol === "https:" || (local && url.protocol === "http:") ? url : null;
  } catch {
    return null;
  }
}

export const isAdminPath = (pathname: string) => pathname === "/admin" || pathname.startsWith("/admin/");
