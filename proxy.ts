import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { routes } from "@/lib/routes";
import { safeReturnPath } from "@/lib/auth-redirect";
import { externalAdminUrl, isAdminPath, localAdminEnabled } from "@/lib/admin/retired";
import { PATHNAME_HEADER } from "@/lib/auth/constants";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";

type CookieToSet = { name: string; value: string; options: Parameters<NextResponse["cookies"]["set"]>[2] };

/**
 * Runs before every page request (see matcher):
 *  1. Refreshes the Supabase session (getUser) and writes the refreshed cookies to both the
 *     request (so Server Components see them) and the response (so the browser stores them).
 *  2. Passes the current path to server code (PATHNAME_HEADER) for "come back after login" links.
 *  3. A logged-out visitor on /llogaria or /pagesa gets a real 307 to /hyr?kthehu=<this page>, and
 *     comes back here after signing in (password, Google or email link). From checkout they can also
 *     continue as a guest there: /pagesa?mysafir=1 is let through.
 *
 *  4. Production: /admin is retired (lib/admin/retired.ts). Redirect to Zana's admin
 *     (NEXT_PUBLIC_ADMIN_URL), or 404 when it isn't set.
 *
 * This is NOT the security check. The account and admin layouts verify the user again on the
 * server (lib/auth/server.ts); everything must stay safe even if this proxy is bypassed.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!localAdminEnabled && isAdminPath(pathname)) {
    const target = externalAdminUrl();
    // 307, not permanent: browsers would cache a 308 and the admin URL may still change.
    if (target) return NextResponse.redirect(target, 307);
    // No page lives at this path, so the app answers with its not-found page and a 404 status.
    return NextResponse.rewrite(new URL("/_admin-retired", request.url));
  }
  const currentPath = pathname + search;

  let cookiesToSet: CookieToSet[] = [];
  let cacheHeaders: Record<string, string> = {};
  let hasUser = false;

  if (isSupabaseConfigured) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet, headers) => {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          cookiesToSet = toSet;
          cacheHeaders = headers;
        },
      },
    });
    // Nothing may run between createServerClient and getUser (Supabase SSR guidance).
    const { data } = await supabase.auth.getUser();
    hasUser = Boolean(data.user);
  }

  const isAccount = pathname === routes.account || pathname.startsWith(`${routes.account}/`);
  // Only the checkout itself: /pagesa/sukses and /pagesa/deshtoi stay reachable.
  const isCheckout = pathname === routes.checkout;
  const isGuestCheckout = isCheckout && request.nextUrl.searchParams.get("mysafir") === "1";

  let response: NextResponse;
  if ((isAccount || (isCheckout && !isGuestCheckout)) && !hasUser) {
    const back = safeReturnPath(currentPath, routes.account);
    response = NextResponse.redirect(new URL(`${routes.login}?kthehu=${encodeURIComponent(back)}`, request.url));
  } else {
    // Built after getUser so the forwarded headers carry any refreshed auth cookies.
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(PATHNAME_HEADER, currentPath);
    response = NextResponse.next({ request: { headers: requestHeaders } });
  }

  cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
  // No-cache headers from @supabase/ssr: a response that sets auth cookies must never be cached.
  Object.entries(cacheHeaders).forEach(([key, value]) => response.headers.set(key, value));
  return response;
}

export const config = {
  matcher: [
    // Everything except build assets, image optimisation, the favicon/icon and static image/font files.
    "/((?!_next/static|_next/image|favicon\\.ico|icon\\.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|woff2?|ttf|otf)$).*)",
  ],
};
