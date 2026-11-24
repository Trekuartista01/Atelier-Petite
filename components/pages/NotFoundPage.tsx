import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Bow } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";
import { SearchForm } from "@/components/search/SearchForm";

const t = sq.notFound;

/** On-brand 404 (app/not-found.tsx). */
export function NotFoundPage() {
  return (
    <div className="container-site pt-16 pb-24 text-center lg:pt-24 lg:pb-32">
      <Reveal immediate>
        <Bow className="mx-auto h-9 w-auto fill-brand-rose" />
        <p className="eyebrow mt-8 text-brand-mauve">{t.eyebrow}</p>
        <h1 className="mt-4 text-[2rem] leading-[1.15] lg:text-[3rem]">{t.title}</h1>
        <p className="mx-auto mt-5 max-w-[36rem] text-[0.9375rem] leading-relaxed text-brand-mauve">{t.body}</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href={routes.home}>{t.cta}</ButtonLink>
          <ButtonLink href={routes.shop} variant="outline">
            {t.shop}
          </ButtonLink>
        </div>
      </Reveal>
      <Reveal delay={0.15} className="mt-16">
        <p className="mb-4 text-[0.875rem] text-brand-mauve">{t.searchLabel}</p>
        <SearchForm label={t.searchLabel} />
      </Reveal>
    </div>
  );
}
