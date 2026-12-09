import Image from "next/image";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Bow } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";

const t = sq.about;

/** Every section fills at least the screen below the sticky header, its content centred. */
const screen = "flex min-h-[calc(100svh-var(--header-h))] flex-col justify-center";

/** /rreth-nesh: full brand story, one screen per section (design "Rreth nesh"). */
export function AboutPage() {
  return (
    <>
      {/* Intro, then the full-width label photo at full screen height */}
      <section aria-labelledby="about-title">
        <header className="container-site pt-12 pb-12 text-center lg:pt-12 lg:pb-10">
          <Reveal immediate>
            <p className="eyebrow mb-4 text-brand-mauve">{t.eyebrow}</p>
            <RevealText
              as="h1"
              id="about-title"
              text={t.title}
              accent={t.titleAccent}
              accentClassName="text-brand-mauve italic"
              className="text-[2.5rem] leading-[1.1] lg:text-[3.75rem]"
            />
            <RevealText text={t.intro} delay={0.25} className="mx-auto mt-6 max-w-[40rem] text-[1.125rem] leading-[1.8] text-brand-mauve lg:text-[1.25rem]" />
          </Reveal>
        </header>
        <Reveal immediate delay={0.15} className="relative h-[calc(100svh-var(--header-h))] min-h-[22rem] overflow-hidden">
          <Image src={t.heroImage} alt={t.heroAlt} fill priority sizes="100vw" className="object-cover object-[50%_50%]" />
        </Reveal>
      </section>

      {/* Story: photo left, text right */}
      <section aria-labelledby="about-story" className={`${screen} container-site py-16 lg:py-20`}>
        <div className="grid items-center gap-12 md:grid-cols-2 lg:gap-24">
          <Reveal className="relative aspect-[3/4] max-h-[calc(100svh-var(--header-h)-6rem)] w-full overflow-hidden">
            <Image src={t.story.image} alt={t.story.alt} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
          </Reveal>
          <Reveal delay={0.1} className="lg:max-w-[34rem]">
            <p className="eyebrow text-brand-mauve">{t.story.eyebrow}</p>
            <RevealText as="h2" id="about-story" text={t.story.title} className="mt-4 text-[2rem] leading-tight lg:text-[3rem]" />
            <span aria-hidden className="mt-6 block h-px w-8 bg-brand-rose" />
            <div className="mt-6 space-y-5 text-[1.125rem] leading-[1.85] text-brand-burgundy/85 lg:text-[1.1875rem]">
              {t.story.paragraphs.map((p) => (
                <RevealText key={p} text={p} stagger={0.02} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Belief: the quote on burgundy */}
      <section aria-labelledby="about-belief" className={`${screen} bg-brand-burgundy py-20 text-brand-cream`}>
        <Reveal className="container-site text-center">
          <Bow className="mx-auto h-8 w-auto fill-brand-cream lg:h-10" />
          <h2 id="about-belief" className="sr-only">
            {t.belief.eyebrow}
          </h2>
          <blockquote>
            <RevealText
              text={`“${t.belief.body}”`}
              className="mx-auto mt-10 max-w-[56rem] text-[1.625rem] leading-[1.5] italic sm:text-[1.875rem] lg:text-[2.375rem] lg:leading-[1.45]"
            />
          </blockquote>
        </Reveal>
      </section>

      {/* Identity: text left, photo right */}
      <section aria-labelledby="about-identity" className={`${screen} container-site py-16 lg:py-20`}>
        <div className="grid items-center gap-12 md:grid-cols-2 lg:gap-24">
          <Reveal className="md:order-first lg:pl-[8%]">
            <h2 id="about-identity" className="eyebrow text-brand-mauve">
              {t.identity.eyebrow}
            </h2>
            <RevealText text={t.identity.body} className="mt-6 text-[1.375rem] leading-[1.6] lg:text-[1.625rem]" />
            <span aria-hidden className="mt-8 block h-px w-8 bg-brand-rose" />
            <RevealText text={t.accent} lang="fr" delay={0.4} stagger={0.08} className="mt-6 text-[1.625rem] text-brand-mauve italic" />
          </Reveal>
          <Reveal
            delay={0.1}
            className="relative order-first aspect-[4/5] max-h-[calc(100svh-var(--header-h)-6rem)] w-full overflow-hidden md:order-last md:justify-self-center lg:max-w-[32rem]"
          >
            <Image src={t.identity.image} alt={t.identity.alt} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
          </Reveal>
        </div>
      </section>

      {/* CTA: rose band with scalloped edges (cream page above, burgundy footer below), framed box. Smaller than a screen. */}
      <section aria-labelledby="about-cta" className="relative bg-brand-rose py-16 lg:py-20">
        <span aria-hidden className="scallop-down absolute inset-x-0 top-0 [--scallop-color:var(--color-brand-cream)]" />
        <span aria-hidden className="scallop-up absolute inset-x-0 bottom-0 [--scallop-color:var(--color-brand-burgundy)]" />
        <div className="container-site w-full">
          <Reveal className="mx-auto flex max-w-[60rem] flex-col items-center justify-center border border-brand-burgundy/35 px-6 py-12 text-center lg:py-14">
            <Bow className="h-9 w-auto fill-brand-burgundy lg:h-10" />
            <RevealText text={t.cta.body} delay={0.1} className="mt-6 text-[1rem] text-brand-mauve" />
            <RevealText as="h2" id="about-cta" text={t.cta.title} delay={0.2} className="mt-3 text-[1.875rem] leading-tight lg:text-[2.375rem]" />
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href={routes.shop}>{t.cta.shop}</ButtonLink>
              <ButtonLink href={routes.contact} variant="outline">
                {t.cta.contact}
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
