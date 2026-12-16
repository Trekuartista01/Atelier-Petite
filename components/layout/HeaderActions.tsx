"use client";

import Link from "next/link";
import { FiHeart, FiShoppingBag, FiUser } from "react-icons/fi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { useHydrated } from "@/hooks/useHydrated";
import { selectCartCount, useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";

export const iconButton =
  "relative inline-flex h-10 w-10 items-center justify-center text-brand-burgundy transition-opacity duration-300 hover:opacity-60 lg:h-11 lg:w-11";

function CountBadge({ count, inline = false }: { count: number; inline?: boolean }) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden
      // Re-mounts when the count changes, so the badge bounces each time something is added.
      key={count}
      className={`pop absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-burgundy px-1 font-sans text-[0.75rem] leading-none text-brand-cream ${inline ? "lg:static lg:h-[1.125rem] lg:min-w-[1.125rem]" : "lg:top-1.5 lg:right-1"}`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function AccountLink({ className = "" }: { className?: string }) {
  return (
    <Link href={routes.account} className={`${iconButton} ${className}`} aria-label={sq.header.account}>
      <FiUser className="h-5 w-5" strokeWidth={1.75} aria-hidden />
    </Link>
  );
}

/** Heart icon with count. Signed in: the account's wishlist page. Guest: opens the wishlist drawer. */
export function WishlistLink({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  const count = useWishlistStore((s) => s.productIds.length);
  const signedIn = useWishlistStore((s) => s.userId !== null);
  const openDrawer = useWishlistStore((s) => s.openDrawer);
  const shown = hydrated ? count : 0;
  if (hydrated && !signedIn) {
    return (
      <button
        type="button"
        onClick={openDrawer}
        aria-haspopup="dialog"
        className={`${iconButton} ${className}`}
        aria-label={shown ? `${sq.header.wishlist} (${shown})` : sq.header.wishlist}
      >
        <FiHeart className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        <CountBadge count={shown} />
      </button>
    );
  }
  return (
    <Link
      href={routes.wishlist}
      className={`${iconButton} ${className}`}
      aria-label={shown ? `${sq.header.wishlist} (${shown})` : sq.header.wishlist}
    >
      <FiHeart className="h-5 w-5" strokeWidth={1.75} aria-hidden />
      <CountBadge count={shown} />
    </Link>
  );
}

/** Cart icon with item count (beside the bag on desktop); opens the cart drawer. */
export function CartButton({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  const count = useCartStore(selectCartCount);
  const openCart = useCartStore((s) => s.openCart);
  const shown = hydrated ? count : 0;
  return (
    <button
      type="button"
      onClick={openCart}
      aria-haspopup="dialog"
      className={`${iconButton} lg:w-auto lg:min-w-11 lg:gap-1.5 lg:px-3 ${className}`}
      aria-label={shown ? `${sq.header.cart}: ${sq.header.cartCount(shown)}` : sq.header.cart}
    >
      <FiShoppingBag className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden />
      <CountBadge count={shown} inline />
    </button>
  );
}
