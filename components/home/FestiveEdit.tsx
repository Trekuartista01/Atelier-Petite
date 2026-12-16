import Link from "next/link";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import type { Product } from "@/types/shop";
import { Price } from "@/components/product/Price";
import { ProductImage } from "@/components/product/ProductImage";
import { OpenUp } from "@/components/ui/OpenUp";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";

const t = sq.home.featured;

/** "The Festive Edit": up to three products (photo, name, price) on a rose band whose scalloped edge hangs over the next section. */
export function FestiveEdit({ products, href, eyebrow }: { products: Product[]; href: string; eyebrow?: string }) {
  return (
    <section aria-labelledby="featured-title" className="relative bg-brand-rose px-5 pt-16 pb-20 md:px-8 lg:px-[8.2vw] lg:pt-[4.2rem] lg:pb-[4.6rem]">
      <span aria-hidden className="scallop-down absolute inset-x-0 top-full z-10 -mt-px [--scallop-color:var(--color-brand-rose)]" />

      <div className="relative flex flex-col items-center gap-5 text-center">
        {eyebrow && <p className="eyebrow text-[0.75rem] text-brand-blush lg:text-[0.875rem] xl:text-[0.9375rem]">{eyebrow}</p>}
        <RevealText
          as="h2"
          id="featured-title"
          text={t.name}
          accent={t.nameAccent}
          accentClassName="text-brand-blush"
          className="text-[3.25rem] leading-[1.05] sm:text-[3.75rem] lg:text-[5rem] xl:text-[6rem] 2xl:text-[6.75rem]"
        />
        <Link
          href={href}
          className="tap-target label border-b border-brand-burgundy pb-1.5 font-semibold transition-opacity duration-300 hover:opacity-70 xl:absolute xl:right-0 xl:bottom-1 text-[0.8125rem]"
        >
          {t.seeMore}
        </Link>
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:mt-[5.4rem] lg:gap-[9.1vw]">
        {products.map((p, i) => (
          // Photos open from the bottom up, one after the other; name and price fade in under them.
          // Two columns on phones: an odd last photo is centred under the pair.
          <li key={p.id} className="max-sm:last:odd:col-span-2 max-sm:last:odd:w-[calc(50%-0.5rem)] max-sm:last:odd:justify-self-center">
            <Link href={routes.product(p.slug)} className="group block">
              <OpenUp delay={i * 0.2} className="relative aspect-[314/418]" frameClassName="shadow-[0_0_16px_rgba(59,7,16,0.08)]">
                <ProductImage
                  src={p.images[0]}
                  alt={p.name}
                  sizes="(min-width: 1024px) 22vw, (min-width: 640px) 31vw, 47vw"
                  className="transition-transform duration-[1400ms] ease-[var(--ease-soft)] group-hover:scale-[1.03]"
                />
              </OpenUp>
              <Reveal delay={0.3 + i * 0.2}>
                <h3 className="mt-3 text-[1.0625rem] leading-snug lg:mt-4">{p.name}</h3>
                <Price price={p.price} salePrice={p.salePrice} className="mt-1 text-[1.25rem]" />
              </Reveal>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
