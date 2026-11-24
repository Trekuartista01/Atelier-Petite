import Image from "next/image";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Bow } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";

const t = sq.about;

/** /rreth-nesh: full brand story (the homepage has the short AboutUsOnHomePage teaser). */
export function AboutPage() {
  return (
    <>
      {/* Intro + wide image */}
      <header className="container-site pt-12 pb-14 text-center lg:pt-20 lg:pb-20">
        <Reveal immediate>
          <p className="eyebrow mb-4 text-brand-mauve">{t.eyebrow}</p>
          <h1 className="text-[2.25rem] leading-[1.1] lg:text-[3.5rem]">
            {t.title} <em className="text-brand-mauve">{t.titleAccent}</em>
          </h1>
          <p className="mx-auto mt-6 max-w-[36rem] text-[0.9375rem] leading-[1.8] text-brand-mauve lg:text-base">{t.intro}</p>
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
            <h2 id="about-story" className="mt-4 text-[1.875rem] leading-tight lg:text-[2.75rem]">
              {t.story.title}
            </h2>
            <span aria-hidden className="mt-6 block h-px w-8 bg-brand-rose" />
            <div className="mt-6 space-y-5 text-[0.9375rem] leading-[1.85] text-brand-burgundy/85">
              {t.story.paragraphs.map((p) => (
                <p key={p}>{p}</p>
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
          <p className="mx-auto mt-8 max-w-[60rem] text-[1.375rem] leading-[1.5] sm:text-[1.625rem] lg:text-[2rem] lg:leading-[1.45]">{t.belief.body}</p>
        </Reveal>
      </section>

      {/* Identity */}
      <section aria-labelledby="about-identity" className="container-site py-20 lg:py-28">
        <div className="grid items-center gap-12 md:grid-cols-2 lg:gap-24">
          <Reveal className="md:order-first">
            <h2 id="about-identity" className="eyebrow text-brand-mauve">
              {t.identity.eyebrow}
            </h2>
            <p className="mt-6 text-[1.25rem] leading-[1.6] lg:text-[1.5rem]">{t.identity.body}</p>
            <span aria-hidden className="mt-8 block h-px w-8 bg-brand-rose" />
            <p className="mt-6 text-[1.5rem] text-brand-mauve italic" lang="fr">
              {t.accent}
            </p>
          </Reveal>
          <Reveal delay={0.1} className="relative order-first aspect-[4/5] overflow-hidden md:order-last">
            <Image src={t.identity.image} alt={t.identity.alt} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section aria-labelledby="about-cta" className="bg-brand-blush py-20 text-center lg:py-24">
        <Reveal className="container-site">
          <h2 id="about-cta" className="text-[1.875rem] leading-tight lg:text-[2.5rem]">
            {t.cta.title}
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[0.9375rem] leading-relaxed text-brand-mauve">{t.cta.body}</p>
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
