import { sq } from "@/content/sq";

/**
 * Placeholder for /produkt/[slug] while the product streams in (the page's <Suspense> fallback). It lets a click on a
 * product show the page frame at once (instant navigation) instead of waiting for the server. Same grid as
 * SinglePageOfProduct, so nothing jumps when the real page arrives.
 */
export function ProductPageSkeleton() {
  return (
    <div className="container-site pt-5 pb-20 lg:pt-8 lg:pb-28" aria-busy="true" role="status">
      <span className="sr-only">{sq.common.loading}</span>
      <div aria-hidden className="motion-safe:animate-pulse">
        <div className="mb-5 h-5 w-64 max-w-full bg-brand-burgundy/10 lg:mb-8" />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-2 lg:grid-cols-[auto_minmax(0,36rem)] lg:justify-center lg:gap-14 xl:grid-cols-[auto_minmax(0,38rem)] xl:gap-20">
          <div className="aspect-[3/4] w-full bg-brand-burgundy/10 lg:w-[min(calc((100svh-var(--header-h)-10rem)*0.75),38vw)]" />
          <div className="space-y-5">
            <div className="h-10 w-3/4 bg-brand-burgundy/10" />
            <div className="h-6 w-1/4 bg-brand-burgundy/10" />
            <div className="h-px w-full bg-brand-burgundy/10" />
            <div className="flex gap-3">
              <div className="h-11 w-20 bg-brand-burgundy/10" />
              <div className="h-11 w-20 bg-brand-burgundy/10" />
            </div>
            <div className="h-12 w-full bg-brand-burgundy/10" />
            <div className="h-5 w-2/3 bg-brand-burgundy/10" />
            <div className="h-5 w-1/2 bg-brand-burgundy/10" />
          </div>
        </div>
      </div>
    </div>
  );
}
