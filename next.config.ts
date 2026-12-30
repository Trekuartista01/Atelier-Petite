import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
const supabaseWs = supabaseUrl.replace(/^https:/, "wss:");

const TURNSTILE = "https://challenges.cloudflare.com";
const META_SCRIPT = "https://connect.facebook.net";
const META = "https://www.facebook.com";
const GOOGLE_MAPS = "https://www.google.com"; // contact page map embed

/*
 * Content-Security-Policy.
 * A nonce-based script-src is not possible here: nonces need every page rendered per request, and
 * cacheComponents' prerendered static shell (Partial Prerendering) can't carry a per-request nonce
 * (see node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md). So:
 *  - Content-Security-Policy (enforced): every directive, with a script-src that still allows
 *    Next's inline bootstrap scripts ('unsafe-inline').
 *  - Content-Security-Policy-Report-Only: the strict script-src (no 'unsafe-inline'), so the browser
 *    console shows what a strict policy would block.
 * Google sign-in is a full-page redirect (no Google scripts or frames), so it needs no entry here.
 */
/** A directive with its sources, skipping empty ones (e.g. no Supabase URL yet). */
const directive = (name: string, ...sources: string[]) => [name, ...sources.filter(Boolean)].join(" ");

const shared = [
  "default-src 'self'",
  `style-src 'self' 'unsafe-inline'`,
  directive("img-src", "'self'", "data:", "blob:", supabaseUrl, META),
  "font-src 'self'",
  directive("connect-src", "'self'", supabaseUrl, supabaseWs, TURNSTILE, META),
  // The Meta Pixel sends larger events as a form posted into a hidden iframe: needs frame-src + form-action.
  `frame-src ${TURNSTILE} ${GOOGLE_MAPS} ${META}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  `form-action 'self' ${META}`,
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
];
const scriptHosts = `${TURNSTILE} ${META_SCRIPT}`;
const devEval = isDev ? " 'unsafe-eval'" : ""; // React dev tooling needs eval in `next dev` only

const enforcedCsp = [...shared, `script-src 'self' 'unsafe-inline'${devEval} ${scriptHosts}`].join("; ");
const reportOnlyCsp = [...shared, `script-src 'self'${devEval} ${scriptHosts}`].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: enforcedCsp },
  { key: "Content-Security-Policy-Report-Only", value: reportOnlyCsp },
];

/** Account and admin pages: never stored by browsers or CDNs, never indexed. */
const privateHeaders = [
  { key: "Cache-Control", value: "private, no-store" },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Serve photos as they are, straight from Supabase Storage and /public. Vercel's Hobby image quota ran out
    // (402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED, 21 Dec 2026), which left newer product photos blank.
    // Remove this line after an upgrade to Vercel Pro to get resized photos again.
    unoptimized: true,
    qualities: [75, 85],
    // Product, collection and banner photos uploaded in the admin (Supabase Storage, public bucket).
    remotePatterns: supabaseUrl ? [new URL(`${supabaseUrl}/storage/v1/object/public/**`)] : [],
  },
  async redirects() {
    // The shop page was renamed from Vajza to Modelet; old links and search results keep working.
    return [{ source: "/vajza", destination: "/modelet", permanent: true }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin", headers: privateHeaders },
      { source: "/admin/:path*", headers: privateHeaders },
      { source: "/llogaria", headers: privateHeaders },
      { source: "/llogaria/:path*", headers: privateHeaders },
    ];
  },
};

export default nextConfig;
