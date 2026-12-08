import Image from "next/image";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Bow } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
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

      {/* Both columns grow with the screen so no wide gap opens between copy and images */}
      <div className="container-site grid w-full items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16 lg:pl-[6.3rem] lg:pr-[5.5rem] xl:gap-20">
        <Reveal>
          {collection.eyebrow && <p className="eyebrow text-[0.75rem] text-brand-cream lg:text-[0.875rem] xl:text-[0.9375rem]">{collection.eyebrow}</p>}
          <RevealText
            as="h2"
            id="featured-title"
            text={collection.name}
            accent={collection.nameAccent}
            accentClassName="block text-brand-pink"
            className="mt-4 text-[3.25rem] leading-[1.05] sm:text-[3.75rem] lg:text-[5rem] xl:text-[6rem] 2xl:text-[6.75rem]"
          />
          <RevealText text={collection.description} delay={0.2} className="mt-7 max-w-[32rem] text-[1rem] leading-[1.85] text-brand-cream lg:text-[1.25rem] xl:max-w-[38rem] xl:text-[1.375rem]" />
          <p className="mt-11 text-[0.75rem] tracking-[0.2em] text-brand-blush/80 uppercase lg:text-[0.8125rem] xl:text-[0.875rem]">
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

        <Reveal delay={0.15} className="relative w-full lg:max-w-[60rem] lg:justify-self-end">
          <div className="grid grid-cols-2 overflow-hidden rounded-[3.5rem] lg:rounded-[7rem]">
            {images.map((img) => (
              <div key={img.src} className="relative aspect-[346/255]">
                <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) min(30vw, 480px), 50vw" className="object-cover" />
              </div>
            ))}
          </div>
          <Bow className="absolute top-1/2 left-1/2 h-auto w-[20%] max-w-[8.75rem] -translate-x-1/2 -translate-y-1/2 fill-white drop-shadow-[0_2px_6px_rgba(59,7,16,0.25)]" />
        </Reveal>
      </div>
    </section>
  );
}
