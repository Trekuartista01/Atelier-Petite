import Image from "next/image";
import { sq } from "@/content/sq";
import { Reveal } from "@/components/ui/Reveal";

const t = sq.home.details;

/** "Bukuria qëndron te detajet": four craft details. */
export function CraftDetails() {
  return (
    <section aria-labelledby="details-title" className="pb-20 lg:pb-28">
      <div className="container-site">
        <Reveal className="text-center">
          <p className="eyebrow text-brand-mauve">{t.eyebrow}</p>
          <h2 id="details-title" className="mt-4 text-[1.875rem] leading-tight lg:text-[2.75rem]">
            {t.title}
          </h2>
          <p className="mx-auto mt-5 max-w-[36rem] text-[0.9375rem] leading-[1.75] text-brand-mauve">{t.body}</p>
        </Reveal>

        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 lg:mt-16 lg:grid-cols-4 lg:gap-x-6">
          {t.items.map((item, i) => (
            <Reveal as="li" key={item.title} delay={i * 0.08}>
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image src={item.image} alt={item.alt} fill sizes="(min-width: 1024px) 320px, 50vw" className="object-cover" />
              </div>
              <span aria-hidden className="mt-4 block h-px w-6 bg-brand-rose" />
              <h3 className="mt-4 text-lg leading-snug lg:text-[1.375rem]">{item.title}</h3>
              <p className="mt-2 text-[0.8125rem] leading-[1.7] text-brand-mauve lg:text-sm">{item.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
