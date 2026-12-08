import Image from "next/image";
import Link from "next/link";
import { PiArrowRightLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { RevealText } from "@/components/ui/RevealText";
import { routes } from "@/lib/routes";
import type { Collection } from "@/types/shop";

/** `compact`: the smaller card used in "Other collections" on a single collection page. */
export function CollectionCard({ collection, sizes, compact = false }: { collection: Collection; sizes: string; compact?: boolean }) {
  return (
    <Link href={routes.collection(collection.slug)} className="group block">
      {/* Arch, like the homepage category cards. The mask keeps Safari from leaking the zoomed image past the curve. */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-brand-blush/40 [-webkit-mask-image:-webkit-radial-gradient(white,black)]">
        <Image
          src={collection.coverImage}
          alt=""
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-soft)] group-hover:scale-[1.03]"
        />
      </div>
      <div className={compact ? "mt-5" : "mt-6"}>
        {collection.eyebrow && <p className="eyebrow text-brand-mauve">{collection.eyebrow}</p>}
        <RevealText as="h2" text={collection.name} accent={collection.nameAccent} accentClassName="text-brand-mauve" className={`mt-3 leading-tight ${compact ? "text-[1.75rem] lg:text-[2.125rem]" : "text-[2rem] lg:text-[2.5rem]"}`} />
        <RevealText text={collection.description} delay={0.2} className={`mt-3 max-w-md leading-[1.75] ${compact ? "text-[1.125rem]" : "text-[1.25rem]"}`} />
        <span className="label mt-6 inline-flex items-center gap-3 text-[0.8125rem] font-semibold">
          <span className="link-underline group-hover:bg-[length:100%_1px]">{sq.collections.viewCollection}</span>
          <PiArrowRightLight className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-soft)] group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
