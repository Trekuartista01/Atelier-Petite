import Image from "next/image";
import Link from "next/link";
import { PiArrowRightLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";

const t = sq.home.categories;

/** "Bli sipas kategorisë": 3 arch image cards on cream. Swipeable row on mobile. */
export function CategoryShowcase() {
  return (
    <section aria-labelledby="categories-title" className="relative pt-16 pb-20 lg:pt-24 lg:pb-[4.5rem]">
      <div className="container-site w-full">
        {/* Wraps on narrow phones so "Shiko të gjitha" drops under the title instead of overflowing. */}
        <Reveal className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <p className="eyebrow text-[1rem]">{t.eyebrow}</p>
            <RevealText as="h2" id="categories-title" text={t.title} className="mt-3 text-[2rem] leading-tight lg:text-[2.875rem]" />
          </div>
          <Link href={routes.shop} className="tap-target label mb-2 shrink-0 border-b border-brand-burgundy pb-1.5 text-[0.8125rem] font-semibold transition-colors duration-300 hover:border-brand-mauve hover:text-brand-mauve">
            {t.seeAll}
          </Link>
        </Reveal>
      </div>

      {/* Mobile: horizontal snap row bleeding to the screen edge. Desktop: 3 centred cards. */}
      <ul className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] md:scroll-px-8 md:px-8 lg:mt-10 lg:justify-center lg:gap-14 lg:overflow-visible xl:gap-20 2xl:gap-24 lg:px-14 lg:pb-0">
        {t.cards.map((card, i) => (
          <Reveal as="li" key={card.href} delay={i * 0.1} className="w-[82%] max-w-[26rem] shrink-0 snap-start sm:w-[48%] lg:w-auto lg:flex-1">
            <Link href={card.href} className="group relative block aspect-[316/421]">
              <span className="absolute inset-0 overflow-hidden rounded-t-full">
                <Image
                  src={card.image}
                  alt={card.alt}
                  fill
                  sizes="(min-width: 1024px) 416px, (min-width: 640px) 48vw, 82vw"
                  className={`object-cover transition-transform duration-[1400ms] ease-[var(--ease-soft)] group-hover:scale-[1.04] ${i === 0 ? "object-[50%_20%]" : ""}`}
                />
              </span>

              {/* Burgundy tint so the title reads */}
              <span
                aria-hidden
                className="absolute inset-0 rounded-t-full bg-gradient-to-t from-brand-burgundy/80 via-brand-burgundy/15 via-45% to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 px-7 pb-10 text-brand-cream">
                <h3 className="text-[1.5rem] leading-tight tracking-[0.06em] uppercase">{card.title}</h3>
                <span className="mt-2.5 flex items-center gap-3 text-[1rem] tracking-[0.16em] uppercase">
                  {card.subtitle}
                  <PiArrowRightLight className="h-3.5 w-3.5 transition-transform duration-500 ease-[var(--ease-soft)] group-hover:translate-x-1" aria-hidden />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
