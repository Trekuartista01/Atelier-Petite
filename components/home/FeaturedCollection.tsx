import Image from "next/image";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Bow } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";
import type { Collection } from "@/types/shop";

/**
 * "The Winter Edit" on a rose band with scalloped top and bottom edges:
 * copy left, a 2×2 detail grid with large rounded corners right, the bow sitting on its centre.
 */
export function FeaturedCollection({ collection, productCount }: { collection: Collection; productCount: number }) {
  const images = collection.gallery.slice(0, 4);

  return (
    <section aria-labelledby="featured-title" className="relative bg-brand-rose py-24 lg:py-[9.75rem]">
      <span aria-hidden className="scallop-down absolute inset-x-0 top-0 [--scallop-color:var(--color-brand-cream)]" />
      <span aria-hidden className="scallop-up absolute inset-x-0 bottom-0 [--scallop-color:var(--color-brand-cream)]" />

      <div className="container-site grid w-full items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,43.25rem)] lg:gap-16 lg:pl-[6.3rem] lg:pr-[5.5rem]">
        <Reveal>
          {collection.eyebrow && <p className="eyebrow text-[0.75rem] text-brand-cream lg:text-[0.8125rem]">{collection.eyebrow}</p>}
          <h2 id="featured-title" className="mt-4 text-[3.25rem] leading-[1.05] sm:text-[3.75rem] lg:text-[4.5rem] xl:text-[5rem]">
            {collection.name}
            {collection.nameAccent && <em className="block text-brand-pink">{collection.nameAccent}</em>}
          </h2>
          <p className="mt-7 max-w-[28rem] text-[1rem] leading-[1.85] text-brand-cream lg:text-[1.125rem]">{collection.description}</p>
          <p className="mt-11 text-[0.75rem] tracking-[0.2em] text-brand-blush/80 uppercase">
            {sq.common.models(productCount)}
            {collection.season && (
              <>
                <span aria-hidden className="mx-3">·</span>
                {collection.season}
              </>
            )}
          </p>
          <ButtonLink href={routes.collection(collection.slug)} className="mt-10">
            {sq.common.discoverCollection}
          </ButtonLink>
        </Reveal>

        <Reveal delay={0.15} className="relative">
          <div className="grid grid-cols-2 overflow-hidden rounded-[3.5rem] lg:rounded-[7rem]">
            {images.map((img) => (
              <div key={img.src} className="relative aspect-[346/255]">
                <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 346px, 50vw" className="object-cover" />
              </div>
            ))}
          </div>
          <Bow className="absolute top-1/2 left-1/2 h-auto w-[20%] max-w-[8.75rem] -translate-x-1/2 -translate-y-1/2 fill-white drop-shadow-[0_2px_6px_rgba(59,7,16,0.25)]" />
        </Reveal>
      </div>
    </section>
  );
}
