import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Bow } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { SearchForm } from "@/components/search/SearchForm";

const t = sq.notFound;

/** On-brand 404 (app/not-found.tsx). */
export function NotFoundPage() {
  return (
    <div className="container-site pt-16 pb-24 text-center lg:pt-24 lg:pb-32">
      <Reveal immediate>
        <Bow className="mx-auto h-9 w-auto fill-brand-rose" />
        <p className="eyebrow mt-8 text-brand-mauve">{t.eyebrow}</p>
        <RevealText as="h1" text={t.title} className="mt-4 text-[2.125rem] leading-[1.15] lg:text-[3.25rem]" />
        <RevealText text={t.body} delay={0.25} className="mx-auto mt-5 max-w-[36rem] text-[1.25rem] leading-relaxed text-brand-mauve" />
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href={routes.home}>{t.cta}</ButtonLink>
          <ButtonLink href={routes.shop} variant="outline">
            {t.shop}
          </ButtonLink>
        </div>
      </Reveal>
      <Reveal delay={0.15} className="mt-16">
        <p className="mb-4 text-[1.25rem] text-brand-mauve">{t.searchLabel}</p>
        <SearchForm label={t.searchLabel} />
      </Reveal>
    </div>
  );
}
