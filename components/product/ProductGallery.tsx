"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PiCaretLeftLight, PiCaretRightLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { ProductImage } from "./ProductImage";

interface ProductGalleryProps {
  images: string[];
  name: string;
}

// Same value for mobile and desktop main images, so the browser fetches one file per image.
const MAIN_SIZES = "(min-width: 1024px) 50vw, 100vw";

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const altFor = (i: number) => sq.product.gallery.imageAlt(name, i + 1, images.length);

  const scrollTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
  };

  const go = (dir: 1 | -1) => setActive((i) => (i + dir + images.length) % images.length);

  return (
    <div>
      {/* Mobile / tablet: swipe track */}
      <div className="lg:hidden">
        <div
          ref={trackRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            setActive(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className="-mx-5 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] md:mx-0"
          aria-roledescription="carousel"
          aria-label={name}
        >
          {images.map((src, i) => (
            <div
              key={src}
              className="relative aspect-[3/4] w-full shrink-0 snap-center bg-brand-blush/40"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${images.length}`}
            >
              <ProductImage src={src} alt={altFor(i)} sizes={MAIN_SIZES} priority={i === 0} />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <div className="mt-4 flex justify-center gap-2.5">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => scrollTo(i)}
                aria-label={sq.product.gallery.showImage(i + 1)}
                aria-current={i === active || undefined}
                className="flex h-6 w-6 items-center justify-center"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-500 ease-[var(--ease-soft)] ${
                    i === active ? "w-5 bg-brand-burgundy" : "w-1.5 bg-brand-burgundy/30"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Desktop: thumbnails + main image */}
      <div className="hidden gap-5 lg:grid lg:grid-cols-[4.5rem_minmax(0,1fr)] xl:grid-cols-[5.5rem_minmax(0,1fr)]">
        <ul className="flex flex-col gap-3">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={sq.product.gallery.showImage(i + 1)}
                aria-current={i === active || undefined}
                className={`relative block aspect-[3/4] w-full overflow-hidden transition-opacity duration-300 ${
                  i === active ? "opacity-100 outline outline-1 outline-offset-2 outline-brand-burgundy" : "opacity-60 hover:opacity-100"
                }`}
              >
                <ProductImage src={src} alt="" sizes="96px" />
              </button>
            </li>
          ))}
        </ul>

        {/* As tall as the screen allows below the announcement bar, header and breadcrumb (width follows from 3:4), so the
            whole photo is visible without scrolling. */}
        <div className="group relative aspect-[3/4] w-full max-w-[calc((100svh-var(--header-h)-10rem)*0.75)] overflow-hidden bg-brand-blush/40">
          <AnimatePresence initial={false}>
            <motion.div
              key={images[active]}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProductImage src={images[active]} alt={altFor(active)} sizes={MAIN_SIZES} priority={active === 0} />
            </motion.div>
          </AnimatePresence>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={sq.product.gallery.previous}
                className="absolute top-1/2 left-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-brand-cream/85 opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus-visible:opacity-100"
              >
                <PiCaretLeftLight className="h-5 w-5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={sq.product.gallery.next}
                className="absolute top-1/2 right-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-brand-cream/85 opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus-visible:opacity-100"
              >
                <PiCaretRightLight className="h-5 w-5" aria-hidden />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
