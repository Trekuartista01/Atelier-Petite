"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePagePath } from "@/lib/use-page-path";
import { PiXLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { useHydrated } from "@/hooks/useHydrated";
import { useWishlistStore } from "@/store/wishlist";
import type { WishlistCard } from "@/app/api/lista-e-deshirave/route";
import { Drawer } from "@/components/ui/Drawer";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Price } from "@/components/product/Price";
import { ProductImage } from "@/components/product/ProductImage";

const t = sq.wishlist;

/**
 * Slide-in wishlist, like the cart drawer. Opens for guests after saving a product and from the
 * header heart. Guests' items live in this browser; signing in moves them into the account.
 * Mounted once in the root layout.
 */
export function WishlistDrawer() {
  const hydrated = useHydrated();
  const pathname = usePagePath();
  const isOpen = useWishlistStore((s) => s.isOpen);
  const close = useWishlistStore((s) => s.closeDrawer);
  const ids = useWishlistStore((s) => s.productIds);
  const userId = useWishlistStore((s) => s.userId);
  const remove = useWishlistStore((s) => s.remove);
  const [cards, setCards] = useState<WishlistCard[]>([]);

  const open = hydrated && isOpen;
  const key = ids.join(",");

  // Product cards for the saved ids (public catalogue data), loaded when the drawer opens or the list changes.
  useEffect(() => {
    if (!open || !key) return;
    const controller = new AbortController();
    fetch(`/api/lista-e-deshirave?ids=${encodeURIComponent(key)}`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<WishlistCard[]>) : []))
      .then(setCards)
      .catch(() => {});
    return () => controller.abort();
  }, [open, key]);

  const byId = new Map(cards.map((c) => [c.id, c]));
  const shown = key ? ids.map((id) => byId.get(id)).filter((c): c is WishlistCard => Boolean(c)) : [];
  const loginHref = `${routes.login}?kthehu=${encodeURIComponent(pathname ?? routes.home)}`;

  return (
    <Drawer
      open={open}
      onClose={close}
      side="right"
      title={t.title}
      footer={
        ids.length > 0 &&
        (userId ? (
          <ButtonLink href={routes.wishlist} onNavigate={close} className="w-full">
            {t.viewAll}
          </ButtonLink>
        ) : (
          <div>
            <p className="text-[1.25rem] leading-relaxed text-brand-mauve">{t.guestNote}</p>
            <ButtonLink href={loginHref} onNavigate={close} variant="outline" className="mt-4 w-full">
              {t.login}
            </ButtonLink>
          </div>
        ))
      }
    >
      {ids.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center py-16 text-center">
          <p className="text-[1.375rem]">{t.empty}</p>
          <p className="mt-2 text-[1.25rem] text-brand-mauve">{t.emptyBody}</p>
          <ButtonLink href={routes.shop} onNavigate={close} className="mt-8">
            {sq.cart.continueShopping}
          </ButtonLink>
        </div>
      ) : (
        <ul className="divide-y divide-brand-burgundy/10">
          {shown.map((item) => (
            <li key={item.id} className="flex gap-4 py-5 sm:gap-5">
              <Link
                href={routes.product(item.slug)}
                onNavigate={close}
                tabIndex={-1}
                aria-hidden
                className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden bg-brand-blush/40 sm:w-24"
              >
                <ProductImage src={item.image} alt="" sizes="128px" />
              </Link>
              <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={routes.product(item.slug)} onNavigate={close} className="text-[1.25rem] leading-snug hover:underline">
                    {item.name}
                  </Link>
                  <Price price={item.price} salePrice={item.salePrice} className="mt-1 text-[1.25rem]" />
                </div>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  aria-label={t.remove(item.name)}
                  className="-mr-2 inline-flex h-9 w-9 shrink-0 items-center justify-center text-brand-mauve hover:text-brand-burgundy"
                >
                  <PiXLight className="h-5 w-5" aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}
