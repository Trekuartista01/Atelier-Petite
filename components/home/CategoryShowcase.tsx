import Image from "next/image";
import Link from "next/link";
import { PiArrowRightLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Reveal } from "@/components/ui/Reveal";

const t = sq.home.categories;

/** "Bli sipas kategorisë": 3 image cards. Swipeable row on mobile. */
export function CategoryShowcase() {
  return (
    <section aria-labelledby="categories-title" className="bg-brand-blush py-16 lg:pt-24 lg:pb-16">
      <div className="container-site">
        <Reveal className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.eyebrow}</p>
            <h2 id="categories-title" className="mt-3 text-[1.875rem] leading-tight lg:text-[2.625rem]">
              {t.title}
            </h2>
          </div>
          <Link href={routes.shop} className="label mb-2 shrink-0 border-b border-brand-burgundy pb-1 text-[0.6875rem] font-semibold transition-colors duration-300 hover:border-brand-mauve hover:text-brand-mauve">
            {t.seeAll}
          </Link>
        </Reveal>
      </div>

      {/* Mobile: horizontal snap row bleeding to the screen edge. Desktop: 3-up across the gutters. */}
      <ul className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] md:scroll-px-8 md:px-8 lg:mt-12 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-14">
        {t.cards.map((card, i) => (
          <Reveal as="li" key={card.href} delay={i * 0.1} className="w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-auto">
            <Link href={card.href} className="group relative block aspect-[3/4] overflow-hidden lg:aspect-[4/5]">
              <Image
                src={card.image}
                alt={card.alt}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 45vw, 78vw"
                className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-soft)] group-hover:scale-[1.04]"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-burgundy/85 via-brand-burgundy/20 via-45% to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-brand-cream lg:p-7">
                <h3 className="text-2xl leading-tight tracking-[0.04em] uppercase">{card.title}</h3>
                <p className="mt-2 flex items-center gap-2 text-[0.6875rem] tracking-[0.16em] uppercase">
                  {card.subtitle}
                  <PiArrowRightLight className="h-3.5 w-3.5 transition-transform duration-500 ease-[var(--ease-soft)] group-hover:translate-x-1" aria-hidden />
                </p>
              </div>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
