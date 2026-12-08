import Image from "next/image";
import { sq } from "@/content/sq";
import { Bow } from "@/components/brand/Logo";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";

const t = sq.home.details;

/** "Bukuria qëndron te detajet": four craft details in ringed circles. */
export function CraftDetails() {
  return (
    <section aria-labelledby="details-title" className="pt-24 pb-28 lg:pt-[6.75rem] lg:pb-[8.5rem]">
      <div className="container-site">
        <Reveal className="text-center">
          <p className="eyebrow text-[1rem] text-brand-mauve">{t.eyebrow}</p>
          <RevealText
            as="h2"
            id="details-title"
            text={t.title}
            accent={t.titleAccent}
            accentClassName="text-brand-mauve"
            className="mt-4 text-[2rem] leading-tight lg:text-[3rem]"
          />
          <RevealText text={t.body} delay={0.25} className="mx-auto mt-5 max-w-[34.5rem] text-[1.25rem] leading-[1.8] text-brand-mauve" />
        </Reveal>

        <ul className="mx-auto mt-14 grid max-w-[78rem] grid-cols-2 gap-x-4 gap-y-12 lg:mt-[5.5rem] lg:grid-cols-4 lg:gap-x-8">
          {t.items.map((item, i) => (
            <Reveal as="li" key={item.title} delay={i * 0.08} className="flex flex-col items-center text-center">
              <div className="relative aspect-square w-full max-w-[15.875rem] overflow-hidden rounded-full border-[5px] border-white shadow-[0_0_22px_rgba(242,189,189,0.7)]">
                <Image src={item.image} alt={item.alt} fill sizes="(min-width: 1024px) 254px, 45vw" className="object-cover" />
              </div>
              <div aria-hidden className="relative mt-6 flex w-full max-w-[15.875rem] justify-center">
                <span className="absolute top-1/2 left-0 h-px w-6 bg-brand-rose" />
                <Bow className="h-5 w-auto fill-brand-burgundy" />
              </div>
              <RevealText as="h3" text={item.title} delay={i * 0.08} className="mt-5 text-[1.1875rem] leading-snug lg:text-[1.5rem]" />
              <p className="mt-3 max-w-[14.5rem] text-[1.0625rem] leading-[1.7] sm:text-[1.25rem] sm:leading-[1.75] text-brand-mauve">{item.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
