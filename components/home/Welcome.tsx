import Image from "next/image";
import { sq } from "@/content/sq";
import { Bow } from "@/components/brand/Logo";
import { BowReveal } from "@/components/home/BowReveal";
import { RevealText } from "@/components/ui/RevealText";

const t = sq.home.welcome;

/*
 * Corner ornaments (design: Frame 27770): the bow wreath (public/images/ornament-bows.svg, 672×669) peeks in at the
 * top-right and bottom-left, cut by the section edges, at about a third of its pink on the burgundy. The offsets are
 * a share of the ornament's own size, so the same part of the wreath shows at every width.
 */
const ornament = "absolute w-[clamp(15rem,54vw,50rem)] opacity-35 select-none";

function CornerOrnaments() {
  return (
    <>
      <Image src="/images/ornament-bows.svg" alt="" width={672} height={669} unoptimized className={`${ornament} top-0 right-0 translate-x-[43%] -translate-y-[43%]`} />
      <Image src="/images/ornament-bows.svg" alt="" width={672} height={669} unoptimized className={`${ornament} bottom-0 left-0 -translate-x-[40.6%] translate-y-[45%]`} />
    </>
  );
}

/**
 * "Mirë se vini" brand statement on burgundy with bow-wreath ornaments in two corners, revealed by a big bow that
 * grows as you scroll (BowReveal). Without motion (prefers-reduced-motion) it's a plain section.
 */
export function Welcome({ id }: { id: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[var(--header-h)] bg-brand-burgundy text-brand-cream">
      <BowReveal decor={<CornerOrnaments />}>
        <div className="container-site flex flex-col items-center py-16 text-center lg:py-20 motion-reduce:pt-0 motion-reduce:pb-20 motion-reduce:lg:pb-28">
          {/* Continues the hero's scroll-cue line (only in the static layout, where it sits under the hero) */}
          <span aria-hidden className="hidden h-[4.5rem] w-px bg-brand-rose/70 motion-reduce:lg:block" />

          <div className="flex flex-col items-center motion-reduce:pt-16 motion-reduce:lg:pt-10">
            <Bow className="h-11 w-auto fill-brand-cream lg:h-14" />
            <p className="eyebrow mt-8 text-[1.125rem] font-normal lg:text-[1.25rem] text-brand-pink lg:mt-12">{t.eyebrow}</p>
            <RevealText
              as="h2"
              id={`${id}-title`}
              text={t.titleStart}
              accent={t.titleAccent}
              accentClassName="text-brand-pink"
              className="mt-6 max-w-[62rem] text-[2.25rem] leading-[1.3] sm:text-[2.875rem] lg:mt-8 lg:text-[3.75rem] lg:leading-[1.2] xl:text-[4.125rem]"
            />
          </div>

          <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[1.375rem] tracking-[0.08em] text-brand-cream/90 lg:mt-14 lg:text-[1.5rem]">
            {t.values.map((v, i) => (
              <li key={v} className="flex items-center gap-6">
                {i > 0 && <span aria-hidden className="h-1 w-1 rounded-full bg-brand-cream/80" />}
                {v}
              </li>
            ))}
          </ul>
        </div>
      </BowReveal>
    </section>
  );
}
