import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { sq } from "@/content/sq";
import { FrameReveal } from "@/components/ui/FrameReveal";

/** The two collections side by side, edge to edge: a photo each with the name over its bottom-left corner. */
export function CollectionSplit() {
  return (
    <section aria-label={sq.collections.title} className="grid sm:grid-cols-2">
      {sq.home.collections.map((c, i) => (
        <Link key={c.href} href={c.href} className="group relative block aspect-[720/600] overflow-hidden focus-visible:-outline-offset-4">
          {/* Photo opens from a small frame when the tile scrolls into view; the name opens with it. */}
          <FrameReveal
            src={c.image}
            alt={c.alt}
            quality={85}
            sizes="(min-width: 640px) 50vw, 100vw"
            delay={i * 0.15}
            className="absolute inset-0"
            imageClassName={`transition-transform duration-[1400ms] ease-[var(--ease-soft)] group-hover:scale-[1.03] ${c.imageClassName}`}
          >
            {/* Soft burgundy fade so the white text reads */}
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-brand-burgundy/30 to-transparent" />
            <span className="absolute bottom-0 left-0 px-5 pb-6 text-white sm:px-8 lg:px-[2.6875rem] lg:pb-[1.5rem]">
              <span className="block text-[1.5rem] leading-tight tracking-[0.06em]">
                <span className="uppercase">{c.name}</span> <em>{c.nameAccent}</em>
              </span>
              <span className="mt-3 flex items-center gap-4 text-[1rem] tracking-[0.16em] uppercase">
                {c.season}
                <FiArrowRight className="h-3.5 w-3.5 transition-transform duration-500 ease-[var(--ease-soft)] group-hover:translate-x-1" aria-hidden />
              </span>
            </span>
          </FrameReveal>
        </Link>
      ))}
    </section>
  );
}
