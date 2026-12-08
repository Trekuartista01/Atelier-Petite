"use client";

import { useEffect } from "react";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { useHydrated } from "@/hooks/useHydrated";
import { useWishlistStore } from "@/store/wishlist";
import type { Product } from "@/types/shop";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ButtonLink } from "@/components/ui/ButtonLink";

/**
 * Wishlist content (works from the zustand store).
 * `catalog` comes from lib/data on the server.
 */
export function WishlistPage({ catalog }: { catalog: Product[] }) {
  const hydrated = useHydrated();
  const ids = useWishlistStore((s) => s.productIds);
  const clear = useWishlistStore((s) => s.clear);
  const pruneLocal = useWishlistStore((s) => s.pruneLocal);

  // Drop saved ids whose product no longer exists (unpublished/deleted), so the header count stays honest.
  // Local only: account rows are removed by the database when a product is deleted (on delete cascade).
  useEffect(() => {
    if (hydrated) pruneLocal(new Set(catalog.map((p) => p.id)));
  }, [hydrated, ids, catalog, pruneLocal]);

  if (!hydrated) {
    return <div aria-hidden className="h-64 animate-pulse bg-brand-blush/40" />;
  }

  // Keep the order the items were saved in (newest first); drop ids no longer in the catalogue.
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const products = ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p));

  if (products.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="text-[1.375rem]">{sq.wishlist.empty}</p>
        <p className="mt-2 text-[1.25rem] text-brand-mauve">{sq.wishlist.emptyBody}</p>
        <ButtonLink href={routes.shop} className="mt-8">
          {sq.cart.continueShopping}
        </ButtonLink>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between border-b border-brand-burgundy/15 pb-4">
        <p className="text-[1.25rem] text-brand-mauve" aria-live="polite">
          {sq.wishlist.count(products.length)}
        </p>
        <button type="button" onClick={clear} className="label link-underline text-[0.8125rem]">
          {sq.wishlist.clear}
        </button>
      </div>
      <ProductGrid products={products} />
    </div>
  );
}
