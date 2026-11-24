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
 * `catalog` comes from lib/data on the server; Milestone 2 fetches only the user's saved products.
 */
export function WishlistPage({ catalog }: { catalog: Product[] }) {
  const hydrated = useHydrated();
  const ids = useWishlistStore((s) => s.productIds);
  const clear = useWishlistStore((s) => s.clear);
  const remove = useWishlistStore((s) => s.remove);

  // Drop saved ids whose product no longer exists (unpublished/deleted), so the header count stays honest.
  useEffect(() => {
    if (!hydrated) return;
    const known = new Set(catalog.map((p) => p.id));
    ids.filter((id) => !known.has(id)).forEach(remove);
  }, [hydrated, ids, catalog, remove]);

  if (!hydrated) {
    return <div aria-hidden className="h-64 animate-pulse bg-brand-blush/40" />;
  }

  // Keep the order the items were saved in (newest first); drop ids no longer in the catalogue.
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const products = ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p));

  if (products.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="text-xl">{sq.wishlist.empty}</p>
        <p className="mt-2 text-[0.9375rem] text-brand-mauve">{sq.wishlist.emptyBody}</p>
        <ButtonLink href={routes.shop} className="mt-8">
          {sq.cart.continueShopping}
        </ButtonLink>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between border-b border-brand-burgundy/15 pb-4">
        <p className="text-sm text-brand-mauve" aria-live="polite">
          {sq.wishlist.count(products.length)}
        </p>
        <button type="button" onClick={clear} className="label link-underline text-[0.6875rem]">
          {sq.wishlist.clear}
        </button>
      </div>
      <ProductGrid products={products} />
    </div>
  );
}
