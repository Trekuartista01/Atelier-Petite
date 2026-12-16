import Image from "next/image";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { HeroVideo } from "./HeroVideo";
import type { Banner as BannerData } from "@/types/shop";

/** The hero is a short looping video (twirling tulle skirt); its first frame is the poster and the LCP image. */
const HERO_VIDEO = "/videos/hero-twirl.mp4"; // 1920×1080, ~2.2 MB
/** Portrait phones only see a slice of the frame: an 810×1080 crop of it (same 60% framing), ~1.5 MB. */
const HERO_VIDEO_MOBILE = "/videos/hero-twirl-mobile.mp4";
const HERO_POSTER = "/images/hero-twirl-poster.jpg";

/**
 * Homepage hero. Sits under the transparent sticky header.
 * Desktop: copy over the light left side of the photo, full viewport height.
 * Mobile: photo on top, copy below on cream (text over the busy photo isn't legible at 375px).
 */
export function Banner({ banner }: { banner: BannerData }) {
  return (
    <section aria-labelledby="banner-title" className="relative bg-brand-cream">
      <div data-hero className="relative h-[calc(68svh+var(--header-h))] min-h-[30rem] w-full overflow-hidden lg:h-[min(50.83vw,100svh-2.5rem)] lg:min-h-[36rem]">
        {/* Desktop: the 16:9 frame sits 14.65% to the right (design v4), so the girl stands clear of the copy; the wash below covers its edge. */}
        <div className="absolute inset-y-0 left-0 w-full lg:left-[14.65%]">
        <Image
          src={HERO_POSTER}
          alt={banner.imageAlt}
          fill
          priority
          quality={85}
          sizes="100vw"
          className="object-cover object-[60%_center] lg:object-center"
        />
        <HeroVideo src={HERO_VIDEO} mobileSrc={HERO_VIDEO_MOBILE} className="absolute inset-0 h-full w-full object-cover object-[60%_center] lg:object-center" />
        </div>
        {/* Cream on the left, fading into the photo (desktop) */}
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 hidden w-[82%] bg-[linear-gradient(to_right,var(--color-brand-cream)_32%,transparent)] lg:block xl:w-[62%]"
        />

        <div className="absolute inset-0 hidden items-center pt-[calc(var(--header-h)-1.25rem)] lg:flex">
          <BannerCopy banner={banner} headingId="banner-title" />
        </div>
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
            <RevealText text={banner.body} delay={0.3} className="mt-5 max-w-[26rem] text-[1.25rem] leading-[1.75] lg:mt-7" />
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
