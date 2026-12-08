import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Bow } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";

const t = sq.homeCta;

/**
 * Closing call to action: a framed panel on a pink band. Its scalloped top rises into the cream
 * section above; the burgundy scallops at its bottom are the top edge of the footer.
 */
export function HomeCta() {
  return (
    <section aria-labelledby="home-cta-title" className="relative bg-brand-pink pt-[5.75rem] pb-[6.5rem] text-center">
      <span aria-hidden className="scallop-up absolute inset-x-0 bottom-full [--scallop-color:var(--color-brand-pink)]" />
      <span aria-hidden className="scallop-up absolute inset-x-0 bottom-0 [--scallop-color:var(--color-brand-burgundy)]" />

      <div className="container-site">
        <Reveal className="border border-brand-rose px-6 pt-11 pb-20 lg:pb-[5.5rem]">
          <Bow className="mx-auto h-[3.75rem] w-auto fill-brand-burgundy" />
          <p className="mt-12 text-[1.25rem] text-brand-mauve">{t.eyebrow}</p>
          <RevealText as="h2" id="home-cta-title" text={t.title} className="mt-7 text-[2.5rem] leading-[1.15] lg:text-[2.875rem]" />
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href={routes.shop}>{t.primary}</ButtonLink>
            <ButtonLink href={routes.contact} variant="outline">
              {t.secondary}
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
