import Image from "next/image";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";

const t = sq.homeAbout;

/** Short brand teaser linking to the full /rreth-nesh page. */
export function AboutUsOnHomePage() {
  return (
    <section aria-labelledby="home-about-title">
      <div className="container-site grid items-center gap-12 border-t border-brand-burgundy/15 py-20 md:grid-cols-2 lg:gap-24 lg:py-28">
        <Reveal className="relative aspect-[4/5] overflow-hidden">
          <Image src={t.image} alt={t.alt} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow text-brand-mauve">{t.eyebrow}</p>
          <h2 id="home-about-title" className="mt-4 text-[1.875rem] leading-tight lg:text-[2.75rem]">
            {t.title}
          </h2>
          <span aria-hidden className="mt-6 block h-px w-8 bg-brand-rose" />
          <p className="mt-6 text-[0.9375rem] leading-[1.85] text-brand-burgundy/85">{t.body}</p>
          <p className="mt-6 text-[1.375rem] text-brand-mauve italic" lang="fr">
            {t.accent}
          </p>
          <ButtonLink href={routes.about} variant="outline" className="mt-8">
            {t.cta}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
