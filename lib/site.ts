/**
 * Public site URL, used for canonical links, sitemap, robots, JSON-LD and llms.txt.
 * TODO(client): production domain (set NEXT_PUBLIC_SITE_URL in the hosting env).
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://atelierpetite.shop").replace(/\/$/, "");

/** Absolute URL for a site path ("/produkt/x" → "https://…/produkt/x"). */
export const absoluteUrl = (path: string) => `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
