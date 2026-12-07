import { getProducts } from "@/lib/data";
import { rateLimit } from "@/lib/server/rate-limit";

export interface CartLineStatus {
  variantId: string;
  /** Euro cents, the current effective price (sale price if set). */
  unitPrice: number;
  stock: number;
  name: string;
  slug: string;
  image: string;
}

/**
 * GET /api/shporta?v=a,b,c: the current price and stock of the cart's variants, from the published
 * catalogue. Variants that are missing from the answer are no longer for sale. Public catalogue data only;
 * place_order() still re-checks everything when the order is placed.
 */
export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("v") ?? "").split(",").filter(Boolean).slice(0, 50);
  if (ids.length === 0) return Response.json([]);
  if (!(await rateLimit("cartLookup"))) return Response.json({ error: "rate_limited" }, { status: 429 });
  const wanted = new Set(ids);
  const lines: CartLineStatus[] = [];
  for (const p of await getProducts()) {
    for (const v of p.variants) {
      if (!wanted.has(v.id)) continue;
      lines.push({
        variantId: v.id,
        unitPrice: p.salePrice ?? p.price,
        stock: v.stock,
        name: p.name,
        slug: p.slug,
        image: p.images[0] ?? "",
      });
    }
  }
  return Response.json(lines);
}
