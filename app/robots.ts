import type { MetadataRoute } from "next";
import { absoluteUrl, siteUrl } from "@/lib/site";

/** Private, per-user or thin pages stay out of search; everything else (incl. AI crawlers, for GEO) is allowed. */
const PRIVATE = ["/llogaria", "/pagesa", "/shporta", "/hyr", "/regjistrohu", "/harrova-fjalekalimin", "/rivendos-fjalekalimin", "/kerko", "/auth/", "/admin"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      // Explicitly welcome AI answer engines (generative engine optimisation).
      { userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended"], allow: "/", disallow: PRIVATE },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: siteUrl,
  };
}
