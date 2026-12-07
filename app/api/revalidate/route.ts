import { revalidateTag } from "next/cache";
import { CATALOGUE_TAG } from "@/lib/data/source";
import { secretMatches } from "@/lib/server/secret";
import { rateLimit } from "@/lib/server/rate-limit";

/*
 * Clears the cached catalogue (products, stock, collections, categories, banners, reviews) right
 * after it changes in Zana's admin. Without this call the site still picks changes up on its own
 * within minutes (products) or an hour (collections, banners).
 *
 * Call it from her admin after a save, or from Supabase → Database → Webhooks on the catalogue
 * tables (products, product_variants, product_collections, collections, categories, banners, reviews, settings):
 *   POST https://<domain>/api/revalidate   header  x-webhook-secret: <REVALIDATE_SECRET>
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return Response.json({ error: "not_configured" }, { status: 503 });
  if (!secretMatches(request.headers.get("x-webhook-secret"), secret)) {
    // Only wrong guesses are counted, so the real webhook is never slowed down.
    if (!(await rateLimit("badSecret"))) return Response.json({ error: "rate_limited" }, { status: 429 });
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  revalidateTag(CATALOGUE_TAG, "max");
  return Response.json({ revalidated: true });
}
