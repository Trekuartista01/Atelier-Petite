import Image from "next/image";
import { sq } from "@/content/sq";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import type { Banner as BannerData } from "@/types/shop";

/**
 * Homepage hero. Sits under the transparent sticky header.
 * Desktop: copy over the light left side of the photo, full viewport height.
 * Mobile: photo on top, copy below on cream (text over the busy photo isn't legible at 375px).
 */
export function Banner({ banner, nextSectionId }: { banner: BannerData; nextSectionId: string }) {
  return (
    <section aria-labelledby="banner-title" className="relative bg-brand-cream">
      <div className="relative h-[68svh] min-h-[26rem] w-full overflow-hidden lg:h-[calc(100svh-2.5rem)] lg:max-h-[60rem] lg:min-h-[44rem]">
        <Image
          src={banner.image}
          alt={banner.imageAlt}
          fill
          priority
          quality={85}
          sizes="100vw"
          // Mobile: centre on the girl. Desktop: anchor left so she sits right of the centred logo.
          className="object-cover object-[72%_center] lg:object-left"
        />
        {/* Soft cream wash on the left for legibility of the copy (desktop) */}
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 hidden w-[55%] bg-gradient-to-r from-brand-cream/70 via-brand-cream/25 to-transparent lg:block"
        />

        <div className="absolute inset-0 hidden items-center pt-[var(--header-h)] lg:flex">
          <BannerCopy banner={banner} headingId="banner-title" />
        </div>

        <a
          href={`#${nextSectionId}`}
          className="label absolute bottom-0 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[0.8125rem] font-semibold lg:flex"
          aria-label={sq.home.banner.scrollCueLabel}
        >
          {sq.home.banner.scrollCue}
          <span aria-hidden className="block h-14 w-px bg-brand-burgundy/70" />
        </a>
      </div>

      {/* Same copy for mobile; CSS shows one or the other, so assistive tech only ever meets one h1. */}
      <div className="py-10 lg:hidden">
        <BannerCopy banner={banner} headingId="banner-title-mobile" />
      </div>
    </section>
  );
}

function BannerCopy({ banner, headingId }: { banner: BannerData; headingId: string }) {
  return (
    <div className="container-site">
      <div className="max-w-[34rem]">
        <Reveal immediate delay={0.1}>
          <RevealText
            as="h1"
            id={headingId}
            text={banner.title}
            accent={banner.titleAccent}
            accentAs="span"
            accentClassName="block text-brand-mauve"
            className="text-[2.75rem] leading-[1.08] uppercase sm:text-[3.25rem] lg:text-[4.25rem] lg:leading-[1.12]"
          />
        </Reveal>
        {banner.body && (
          <Reveal immediate delay={0.25}>
            <RevealText text={banner.body} delay={0.3} className="mt-5 max-w-[26rem] text-[1.25rem] leading-[1.75] lg:mt-7 lg:text-[1.25rem]" />
          </Reveal>
        )}
        <Reveal immediate delay={0.4}>
          <ButtonLink href={banner.ctaHref} className="mt-7 lg:mt-8">
            {banner.ctaLabel}
          </ButtonLink>
        </Reveal>
      </div>
    </div>
  );
}
