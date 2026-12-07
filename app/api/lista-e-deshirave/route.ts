import { getProducts } from "@/lib/data";
import { rateLimit } from "@/lib/server/rate-limit";

export interface WishlistCard {
  id: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  salePrice?: number;
}

/**
 * GET /api/lista-e-deshirave?ids=a,b,c: public catalogue data (name, image, price) for the wishlist
 * drawer. No user data: the ids come from the browser (guest list) or the user's own wishlist rows.
 */
export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, 100);
  if (ids.length === 0) return Response.json([]);
  if (!(await rateLimit("wishlistLookup"))) return Response.json({ error: "rate_limited" }, { status: 429 });
  const wanted = new Set(ids);
  const products = (await getProducts()).filter((p) => wanted.has(p.id));
  const cards: WishlistCard[] = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    image: p.images[0] ?? "",
    price: p.price,
    salePrice: p.salePrice,
  }));
  return Response.json(cards);
}
