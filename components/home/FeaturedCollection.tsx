import Image from "next/image";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";
import type { Collection } from "@/types/shop";

/** "The Winter Edit": copy left, 2×2 detail grid right. */
export function FeaturedCollection({ collection, productCount }: { collection: Collection; productCount: number }) {
  const images = collection.gallery.slice(0, 4);

  return (
    <section aria-labelledby="featured-title" className="py-20 lg:py-[7.5rem]">
      <div className="container-site grid items-center gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <Reveal>
          {collection.eyebrow && <p className="eyebrow text-brand-mauve">{collection.eyebrow}</p>}
          <h2 id="featured-title" className="mt-5 text-[2.75rem] leading-[1.05] lg:text-[3.75rem]">
            {collection.name}
            {collection.nameAccent && <em className="block text-brand-mauve">{collection.nameAccent}</em>}
          </h2>
          <p className="mt-7 max-w-[32rem] text-[0.9375rem] leading-[1.8]">{collection.description}</p>
          <p className="mt-8 text-[0.6875rem] tracking-[0.2em] text-brand-mauve uppercase">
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

        <Reveal delay={0.15} className="grid grid-cols-2">
          {images.map((img) => (
            <div key={img.src} className="relative aspect-[4/3] overflow-hidden">
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(min-width: 1024px) 33vw, 50vw"
                className="object-cover"
              />
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
