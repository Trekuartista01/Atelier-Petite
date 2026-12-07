import type { Product } from "@/types/shop";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  products: Product[];
  /** Column layout; "full" = no sidebar next to it. */
  layout?: "full" | "with-sidebar";
  className?: string;
}

const layouts = {
  full: {
    grid: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
    sizes: "(min-width: 1024px) 24vw, (min-width: 768px) 32vw, 48vw",
  },
  "with-sidebar": {
    grid: "grid-cols-2 md:grid-cols-3 2xl:grid-cols-4",
    sizes: "(min-width: 1536px) 20vw, (min-width: 1024px) 26vw, (min-width: 768px) 32vw, 48vw",
  },
};

export function ProductGrid({ products, layout = "full", className = "" }: ProductGridProps) {
  const l = layouts[layout];
  return (
    <ul className={`grid gap-x-3 gap-y-10 sm:gap-x-5 lg:gap-x-6 lg:gap-y-14 ${l.grid} ${className}`}>
      {products.map((p, i) => (
        // The first row plays a quick staggered intro on load; the rest rise in as they scroll into view.
        <li
          key={p.id}
          className={i < 4 ? "intro" : "rise-on-view"}
          style={i < 4 ? ({ "--intro-delay": `${0.1 + i * 0.08}s` } as React.CSSProperties) : undefined}
        >
          <ProductCard product={p} sizes={l.sizes} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 8, layout = "full" }: { count?: number; layout?: ProductGridProps["layout"] }) {
  return (
    <ul aria-hidden className={`grid gap-x-3 gap-y-10 sm:gap-x-5 lg:gap-x-6 lg:gap-y-14 ${layouts[layout ?? "full"].grid}`}>
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <div className="aspect-[3/4] animate-pulse bg-brand-blush/50" />
          <div className="mt-4 h-4 w-3/4 animate-pulse bg-brand-blush/50" />
          <div className="mt-2 h-4 w-1/4 animate-pulse bg-brand-blush/50" />
        </li>
      ))}
    </ul>
  );
}
