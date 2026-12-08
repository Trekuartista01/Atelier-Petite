import { sq } from "@/content/sq";
import { Bow } from "@/components/brand/Logo";
import { BowReveal } from "@/components/home/BowReveal";
import { RevealText } from "@/components/ui/RevealText";

const t = sq.home.welcome;

/**
 * "Mirë se vini" brand statement on burgundy, revealed by a big bow that unties as you scroll
 * (BowReveal). Without motion (prefers-reduced-motion) it's a plain section.
 */
export function Welcome({ id }: { id: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[var(--header-h)] bg-brand-burgundy text-brand-cream">
      <BowReveal>
        <div className="container-site flex flex-col items-center py-16 text-center lg:py-20 motion-reduce:pt-0 motion-reduce:pb-20 motion-reduce:lg:pb-28">
          {/* Continues the hero's scroll-cue line (only in the static layout, where it sits under the hero) */}
          <span aria-hidden className="hidden h-[4.5rem] w-px bg-brand-rose/70 motion-reduce:lg:block" />

          <div className="flex flex-col items-center motion-reduce:pt-16 motion-reduce:lg:pt-10">
            <Bow className="h-10 w-auto fill-brand-cream lg:h-12" />
            <p className="eyebrow mt-8 text-[1rem] font-normal text-brand-pink lg:mt-12">{t.eyebrow}</p>
            <RevealText
              as="h2"
              id={`${id}-title`}
              text={t.titleStart}
              accent={t.titleAccent}
              accentClassName="text-brand-pink"
              className="mt-6 max-w-[54rem] text-[2rem] leading-[1.3] sm:text-[2.5rem] lg:mt-8 lg:text-[3.25rem] lg:leading-[1.2] xl:text-[3.5rem]"
            />
          </div>

          <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[1.25rem] tracking-[0.08em] text-brand-cream/90 lg:mt-14 lg:text-[1.25rem]">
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
