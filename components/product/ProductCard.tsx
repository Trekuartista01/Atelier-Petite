import Link from "next/link";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { isSoldOut } from "@/lib/product";
import type { Product } from "@/types/shop";
import { Price } from "./Price";
import { ProductImage } from "./ProductImage";
import { WishlistButton } from "./WishlistButton";

interface ProductCardProps {
  product: Product;
  /** next/image sizes for the grid it sits in. */
  sizes?: string;
  priority?: boolean;
}

/**
 * Image-first card (Ralph Lauren kids reference): 3:4 photo, second photo on hover
 * (pointer devices only), name, price, quiet wishlist heart. Works in server and client trees.
 */
export function ProductCard({
  product,
  sizes = "(min-width: 1536px) 22vw, (min-width: 1024px) 28vw, (min-width: 768px) 33vw, 50vw",
  priority,
}: ProductCardProps) {
  const [primary, secondary] = product.images;
  const soldOut = isSoldOut(product);

  return (
    <article className="group relative">
      <Link href={routes.product(product.slug)} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-brand-blush/40 [&_img]:transition-transform [&_img]:duration-[1400ms] [&_img]:ease-[var(--ease-soft)] [@media(hover:hover)]:group-hover:[&_img]:scale-[1.04]">
          <ProductImage src={primary} alt={product.name} sizes={sizes} priority={priority} />
          {secondary && (
            <div className="absolute inset-0 opacity-0 transition-opacity duration-700 ease-[var(--ease-soft)] [@media(hover:hover)]:group-hover:opacity-100">
              <ProductImage src={secondary} alt="" sizes={sizes} />
            </div>
          )}
          {soldOut && (
            <span className="absolute bottom-3 left-3 bg-brand-cream/90 px-2.5 py-1 text-[1rem] tracking-[0.16em] uppercase">
              {sq.product.soldOut}
            </span>
          )}
        </div>

        <div className="mt-3 pr-8 lg:mt-4">
          <h3 className="text-[1.0625rem] leading-snug lg:text-[1.0625rem]">{product.name}</h3>
          <Price price={product.price} salePrice={product.salePrice} className="mt-1 text-[1.25rem] lg:text-[1.25rem]" />
        </div>
      </Link>

      <WishlistButton
        productId={product.id}
        productName={product.name}
        className="absolute top-2 right-2 h-9 w-9 bg-brand-cream/0 transition-colors hover:bg-brand-cream/70"
        iconClassName="h-[1.15rem] w-[1.15rem]"
      />
    </article>
  );
}
