"use client";

import { PiHeartFill, PiHeartLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { useHydrated } from "@/hooks/useHydrated";
import { useWishlistStore } from "@/store/wishlist";

interface WishlistButtonProps {
  productId: string;
  productName: string;
  className?: string;
  iconClassName?: string;
}

export function WishlistButton({ productId, productName, className = "", iconClassName = "h-5 w-5" }: WishlistButtonProps) {
  const hydrated = useHydrated();
  const active = useWishlistStore((s) => s.productIds.includes(productId)) && hydrated;
  const toggle = useWishlistStore((s) => s.toggle);

  return (
    <button
      type="button"
      onClick={(e) => {
        // The button sits inside the card's link area; don't navigate.
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
      }}
      aria-pressed={active}
      aria-label={active ? sq.product.removeFromWishlistNamed(productName) : sq.product.addToWishlistNamed(productName)}
      className={`inline-flex items-center justify-center text-brand-burgundy transition-transform duration-300 ease-[var(--ease-soft)] active:scale-90 ${className}`}
    >
      {active ? <PiHeartFill key="on" className={`pop ${iconClassName}`} aria-hidden /> : <PiHeartLight key="off" className={iconClassName} aria-hidden />}
    </button>
  );
}
