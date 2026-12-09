import { sq } from "@/content/sq";

/**
 * Placeholder for /koleksionet/[slug] while the collection streams in (the page's <Suspense> fallback), so a click on a
 * collection shows the page frame at once (instant navigation). Mirrors CollectionPage's intro section.
 */
export function CollectionPageSkeleton() {
  return (
    <div className="container-site grid items-center gap-10 pt-10 pb-16 lg:grid-cols-2 lg:gap-16 lg:pt-16 lg:pb-24" aria-busy="true" role="status">
      <span className="sr-only">{sq.common.loading}</span>
      <div aria-hidden className="order-2 space-y-6 motion-safe:animate-pulse lg:order-1">
        <div className="h-5 w-40 bg-brand-burgundy/10" />
        <div className="h-14 w-3/4 bg-brand-burgundy/10 lg:h-20" />
        <div className="space-y-3">
          <div className="h-5 w-full bg-brand-burgundy/10" />
          <div className="h-5 w-5/6 bg-brand-burgundy/10" />
          <div className="h-5 w-2/3 bg-brand-burgundy/10" />
        </div>
        <div className="h-5 w-48 bg-brand-burgundy/10" />
      </div>
      <div aria-hidden className="order-1 aspect-[4/5] bg-brand-burgundy/10 motion-safe:animate-pulse lg:order-2 lg:aspect-auto lg:h-[min(76svh,44rem)]" />
    </div>
  );
}
