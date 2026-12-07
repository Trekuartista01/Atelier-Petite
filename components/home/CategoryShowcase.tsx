import Image from "next/image";
import Link from "next/link";
import { PiArrowRightLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Reveal } from "@/components/ui/Reveal";

const t = sq.home.categories;

/**
 * "Bli sipas kategorisë": 3 image cards on cream. Swipeable row on mobile.
 * Card 1 is a short panel with the model rising out of its top (her photo's background is the
 * page cream, so the part above the panel blends in); cards 2–3 are arches.
 */
export function CategoryShowcase() {
  return (
    <section aria-labelledby="categories-title" className="relative pt-16 pb-20 lg:pt-24 lg:pb-[4.5rem]">
      <div className="container-site w-full">
        <Reveal className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-[0.625rem]">{t.eyebrow}</p>
            <h2 id="categories-title" className="mt-3 text-[1.875rem] leading-tight lg:text-[2.625rem]">
              {t.title}
            </h2>
          </div>
          <Link href={routes.shop} className="tap-target label mb-2 shrink-0 border-b border-brand-burgundy pb-1.5 text-[0.6875rem] font-semibold transition-colors duration-300 hover:border-brand-mauve hover:text-brand-mauve">
            {t.seeAll}
          </Link>
        </Reveal>
      </div>

      {/* Mobile: horizontal snap row bleeding to the screen edge. Desktop: 3 centred cards. */}
      <ul className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] md:scroll-px-8 md:px-8 lg:mt-10 lg:justify-center lg:gap-14 lg:overflow-visible xl:gap-20 2xl:gap-24 lg:px-14 lg:pb-0">
        {t.cards.map((card, i) => {
          const lifted = i === 0;
          return (
            <Reveal as="li" key={card.href} delay={i * 0.1} className="w-[82%] max-w-[26rem] shrink-0 snap-start sm:w-[48%] lg:w-auto lg:flex-1">
              <Link href={card.href} className="group relative block aspect-[316/421]">
                {/* Panel: full arch, or the short rectangle of the lifted card */}
                <span
                  className={`absolute inset-x-0 bottom-0 overflow-hidden ${lifted ? "top-[40%]" : "top-0 rounded-t-full"}`}
                >
                  {!lifted && (
                    <Image
                      src={card.image}
                      alt={card.alt}
                      fill
                      sizes="(min-width: 1024px) 416px, (min-width: 640px) 48vw, 82vw"
                      className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-soft)] group-hover:scale-[1.04]"
                    />
                  )}
                </span>

                {lifted && (
                  <Image
                    src={card.image}
                    alt={card.alt}
                    fill
                    sizes="(min-width: 1024px) 416px, (min-width: 640px) 48vw, 82vw"
                    className="object-cover object-[50%_8%] transition-transform duration-[1400ms] ease-[var(--ease-soft)] [transform-origin:50%_100%] group-hover:scale-[1.03]"
                  />
                )}

                {/* Burgundy tint over the panel only */}
                <span
                  aria-hidden
                  className={`absolute inset-x-0 bottom-0 ${
                    lifted
                      ? "top-[40%] bg-gradient-to-b from-brand-burgundy/[0.04] via-brand-burgundy/35 to-brand-burgundy/60"
                      : "top-0 rounded-t-full bg-gradient-to-t from-brand-burgundy/80 via-brand-burgundy/15 via-45% to-transparent"
                  }`}
                />

                <div className="absolute inset-x-0 bottom-0 px-7 pb-10 text-brand-cream">
                  <h3 className="text-[1.375rem] leading-tight tracking-[0.06em] uppercase">{card.title}</h3>
                  <span className="mt-2.5 flex items-center gap-3 text-[0.625rem] tracking-[0.16em] uppercase">
                    {card.subtitle}
                    <PiArrowRightLight className="h-3.5 w-3.5 transition-transform duration-500 ease-[var(--ease-soft)] group-hover:translate-x-1" aria-hidden />
                  </span>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
