"use client";

import Link from "next/link";
import { PiHandbagLight, PiHeartLight, PiUserLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { useHydrated } from "@/hooks/useHydrated";
import { selectCartCount, useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";

export const iconButton =
  "relative inline-flex h-10 w-10 items-center justify-center text-brand-burgundy transition-opacity duration-300 hover:opacity-60 lg:h-11 lg:w-11";

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden
      // Re-mounts when the count changes, so the badge bounces each time something is added.
      key={count}
      className="pop absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-burgundy px-1 font-sans text-[0.625rem] leading-none text-brand-cream lg:top-1.5 lg:right-1"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function AccountLink({ className = "" }: { className?: string }) {
  return (
    <Link href={routes.account} className={`${iconButton} ${className}`} aria-label={sq.header.account}>
      <PiUserLight className="h-[1.35rem] w-[1.35rem]" aria-hidden />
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
        <PiHeartLight className="h-[1.35rem] w-[1.35rem]" aria-hidden />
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
      <PiHeartLight className="h-[1.35rem] w-[1.35rem]" aria-hidden />
      <CountBadge count={shown} />
    </Link>
  );
}

/** Cart icon with item count; opens the cart drawer. */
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
      className={`${iconButton} ${className}`}
      aria-label={shown ? `${sq.header.cart}: ${sq.header.cartCount(shown)}` : sq.header.cart}
    >
      <PiHandbagLight className="h-[1.4rem] w-[1.4rem]" aria-hidden />
      <CountBadge count={shown} />
    </button>
  );
}
