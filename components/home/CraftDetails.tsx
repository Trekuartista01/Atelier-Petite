import Image from "next/image";
import { sq } from "@/content/sq";
import { Bow } from "@/components/brand/Logo";
import { Reveal } from "@/components/ui/Reveal";

const t = sq.home.details;

/** "Bukuria qëndron te detajet": four craft details in ringed circles. */
export function CraftDetails() {
  return (
    <section aria-labelledby="details-title" className="pt-24 pb-28 lg:pt-[6.75rem] lg:pb-[8.5rem]">
      <div className="container-site">
        <Reveal className="text-center">
          <p className="eyebrow text-[0.625rem] text-brand-mauve">{t.eyebrow}</p>
          <h2 id="details-title" className="mt-4 text-[1.875rem] leading-tight lg:text-[2.75rem]">
            {t.title} <em className="text-brand-mauve">{t.titleAccent}</em>
          </h2>
          <p className="mx-auto mt-5 max-w-[34.5rem] text-[0.875rem] leading-[1.8] text-brand-mauve">{t.body}</p>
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
              <h3 className="mt-5 text-lg leading-snug lg:text-[1.375rem]">{item.title}</h3>
              <p className="mt-3 max-w-[14.5rem] text-[0.8125rem] leading-[1.75] text-brand-mauve">{item.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
