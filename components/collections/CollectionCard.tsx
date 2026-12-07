import Image from "next/image";
import Link from "next/link";
import { PiArrowRightLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import type { Collection } from "@/types/shop";

export function CollectionCard({ collection, sizes }: { collection: Collection; sizes: string }) {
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
      <div className="mt-6">
        {collection.eyebrow && <p className="eyebrow text-brand-mauve">{collection.eyebrow}</p>}
        <h2 className="mt-3 text-[1.875rem] leading-tight lg:text-[2.25rem]">
          {collection.name}
          {collection.nameAccent && <em className="text-brand-mauve"> {collection.nameAccent}</em>}
        </h2>
        <p className="mt-3 max-w-md text-[0.9375rem] leading-[1.75]">{collection.description}</p>
        <span className="label mt-6 inline-flex items-center gap-3 text-[0.6875rem] font-semibold">
          <span className="link-underline group-hover:bg-[length:100%_1px]">{sq.collections.viewCollection}</span>
          <PiArrowRightLight className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-soft)] group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
