import { siteUrl } from "@/lib/site";
import { safeReturnPath } from "@/lib/auth-redirect";
import { AUTH_CALLBACK_PATH } from "@/lib/supabase/config";

/** Marks a callback as coming from an email link (confirmation, recovery), for the error message. */
export const EMAIL_LINK_PARAM = "lloji";
export const EMAIL_LINK_VALUE = "email";

/**
 * Callback URL for links in auth emails (sign-up confirmation, password recovery), on
 * NEXT_PUBLIC_SITE_URL. Set NEXT_PUBLIC_SITE_URL=http://localhost:3000 in .env.local for local
 * testing, and list `<site>/auth/callback` under Supabase → Auth → URL Configuration → Redirect URLs.
 */
export function emailLinkCallbackUrl(returnTo: string): string {
  const url = new URL(AUTH_CALLBACK_PATH, siteUrl);
  url.searchParams.set("kthehu", safeReturnPath(returnTo));
  url.searchParams.set(EMAIL_LINK_PARAM, EMAIL_LINK_VALUE);
  return url.toString();
}
