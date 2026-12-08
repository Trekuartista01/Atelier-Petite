import Image from "next/image";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Bow } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";

const t = sq.about;

/** /rreth-nesh: full brand story. */
export function AboutPage() {
  return (
    <>
      {/* Intro + wide image */}
      <header className="container-site pt-12 pb-14 text-center lg:pt-20 lg:pb-20">
        <Reveal immediate>
          <p className="eyebrow mb-4 text-brand-mauve">{t.eyebrow}</p>
          <RevealText as="h1" text={t.title} accent={t.titleAccent} accentClassName="text-brand-mauve" className="text-[2.5rem] leading-[1.1] lg:text-[3.75rem]" />
          <RevealText text={t.intro} delay={0.25} className="mx-auto mt-6 max-w-[36rem] text-[1.25rem] leading-[1.8] text-brand-mauve lg:text-[1.25rem]" />
        </Reveal>
      </header>
      <Reveal immediate delay={0.15} className="container-site">
        <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/9] lg:aspect-[21/9]">
          <Image src={t.heroImage} alt={t.heroAlt} fill priority sizes="100vw" className="object-cover object-[50%_30%]" />
        </div>
      </Reveal>

      {/* Story */}
      <section aria-labelledby="about-story" className="container-site py-20 lg:py-28">
        <div className="grid items-center gap-12 md:grid-cols-2 lg:gap-24">
          <Reveal className="relative aspect-[3/4] overflow-hidden">
            <Image src={t.story.image} alt={t.story.alt} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow text-brand-mauve">{t.story.eyebrow}</p>
            <RevealText as="h2" id="about-story" text={t.story.title} className="mt-4 text-[2rem] leading-tight lg:text-[3rem]" />
            <span aria-hidden className="mt-6 block h-px w-8 bg-brand-rose" />
            <div className="mt-6 space-y-5 text-[1.25rem] leading-[1.85] text-brand-burgundy/85">
              {t.story.paragraphs.map((p) => (
                <RevealText key={p} text={p} stagger={0.02} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Belief: statement band */}
      <section aria-labelledby="about-belief" className="bg-brand-burgundy py-20 text-brand-cream lg:py-28">
        <Reveal className="container-site text-center">
          <Bow className="mx-auto h-8 w-auto fill-brand-cream" />
          <h2 id="about-belief" className="eyebrow mt-6 font-normal text-brand-pink">
            {t.belief.eyebrow}
          </h2>
          <RevealText text={t.belief.body} className="mx-auto mt-8 max-w-[60rem] text-[1.5rem] leading-[1.5] sm:text-[1.75rem] lg:text-[2.125rem] lg:leading-[1.45]" />
        </Reveal>
      </section>

      {/* Identity */}
      <section aria-labelledby="about-identity" className="container-site py-20 lg:py-28">
        <div className="grid items-center gap-12 md:grid-cols-2 lg:gap-24">
          <Reveal className="md:order-first">
            <h2 id="about-identity" className="eyebrow text-brand-mauve">
              {t.identity.eyebrow}
            </h2>
            <RevealText text={t.identity.body} className="mt-6 text-[1.375rem] leading-[1.6] lg:text-[1.625rem]" />
            <span aria-hidden className="mt-8 block h-px w-8 bg-brand-rose" />
            <RevealText text={t.accent} lang="fr" delay={0.4} stagger={0.08} className="mt-6 text-[1.625rem] text-brand-mauve italic" />
          </Reveal>
          <Reveal delay={0.1} className="relative order-first aspect-[4/5] overflow-hidden md:order-last">
            <Image src={t.identity.image} alt={t.identity.alt} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section aria-labelledby="about-cta" className="bg-brand-blush py-20 text-center lg:py-24">
        <Reveal className="container-site">
          <RevealText as="h2" id="about-cta" text={t.cta.title} className="text-[2rem] leading-tight lg:text-[2.75rem]" />
          <RevealText text={t.cta.body} delay={0.2} className="mx-auto mt-4 max-w-md text-[1.25rem] leading-relaxed text-brand-mauve" />
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href={routes.shop}>{t.cta.shop}</ButtonLink>
            <ButtonLink href={routes.contact} variant="outline">
              {t.cta.contact}
            </ButtonLink>
          </div>
        </Reveal>
      </section>
    </>
  );
}
