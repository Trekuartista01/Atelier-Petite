import Image from "next/image";
import Link from "next/link";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Bow } from "@/components/brand/Logo";
import { RevealText } from "@/components/ui/RevealText";

const t = sq.home.welcome;

/*
 * Corner ornaments: the bow wreath (public/images/ornament-bows.svg, 672×669, shown 1:1 at the 1440px design width)
 * peeks in at the top-right and bottom-left, cut by the section edges. The offsets are a share of the ornament's own
 * size, so the same part of the wreath shows at every width.
 */
const ornament = "absolute w-[clamp(15rem,46.67vw,56rem)] max-w-none opacity-[0.36] select-none";

/** Brand statement on burgundy with bow-wreath ornaments in two corners. */
export function Welcome({ id }: { id: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative scroll-mt-[var(--header-h)] overflow-hidden bg-brand-burgundy text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Image src="/images/ornament-bows.svg" alt="" width={672} height={669} unoptimized className={`${ornament} top-0 right-0 translate-x-[42.3%] -translate-y-[42.9%]`} />
        <Image src="/images/ornament-bows.svg" alt="" width={672} height={669} unoptimized className={`${ornament} bottom-0 left-0 -translate-x-[41%] translate-y-[44.7%]`} />
      </div>
      <div className="container-site relative flex min-h-[26rem] flex-col items-center justify-center py-24 text-center lg:min-h-[34.875rem] lg:pt-[7.25rem] lg:pb-[9.5rem]">
        <Bow className="h-12 w-auto fill-white lg:h-[3.9375rem]" />
        <RevealText
          as="h2"
          id={`${id}-title`}
          text={t.titleStart}
          accent={t.titleAccent}
          accentClassName="text-brand-pink"
          className="mt-10 max-w-[62rem] text-[2.25rem] leading-[1.3] sm:text-[2.875rem] lg:mt-[3.9rem] lg:text-[3.75rem] lg:leading-[1.2] xl:text-[4.125rem]"
        />
        <Link
          href={routes.about}
          className="tap-target label mt-9 border-b border-white pb-1.5 font-semibold transition-opacity duration-300 hover:opacity-70 lg:mt-[2.6rem] text-[0.8125rem]"
        >
          {t.cta}
        </Link>
      </div>
    </section>
  );
}
