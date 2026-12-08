import Link from "next/link";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import type { NavLink } from "@/components/layout/navigation";

const t = sq.info;

const helpLinks: NavLink[] = [
  { label: t.links.sizeGuide, href: routes.sizeGuide },
  { label: t.links.shipping, href: routes.shipping },
  { label: t.links.exchanges, href: routes.exchanges },
  { label: t.links.faq, href: routes.faq },
];

const legalLinks: NavLink[] = [
  { label: t.links.privacy, href: routes.privacy },
  { label: t.links.terms, href: routes.terms },
  { label: t.links.cookies, href: routes.cookies },
];

interface InfoPageLayoutProps {
  /** This page's route, highlighted in the side navigation. */
  current: string;
  eyebrow: string;
  title: string;
  intro?: string;
  /** ISO date shown as "Përditësuar më …" (legal pages). */
  updated?: string;
  children: React.ReactNode;
}

function NavGroup({ heading, links, current }: { heading: string; links: NavLink[]; current: string }) {
  return (
    <div>
      <h2 className="eyebrow text-[1rem] text-brand-mauve">{heading}</h2>
      <ul className="mt-4 space-y-3">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} aria-current={l.href === current ? "page" : undefined} className="link-underline text-[1.25rem] aria-[current=page]:text-brand-mauve">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Shared calm text layout for help & legal pages: title, side navigation, readable column, contact prompt. */
export function InfoPageLayout({ current, eyebrow, title, intro, updated, children }: InfoPageLayoutProps) {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} intro={intro} />
      <div className="container-site pb-20 lg:pb-28">
        <div className="grid gap-14 border-t border-brand-burgundy/15 pt-12 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-20 lg:pt-16">
          <nav aria-label={t.navLabel} className="order-last grid grid-cols-2 gap-8 border-t border-brand-burgundy/15 pt-10 lg:order-first lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:block lg:space-y-10 lg:self-start lg:border-0 lg:pt-0">
            <NavGroup heading={t.helpHeading} links={helpLinks} current={current} />
            <NavGroup heading={t.legalHeading} links={legalLinks} current={current} />
          </nav>

          <div className="min-w-0">
            {updated && <p className="mb-10 text-[1.25rem] text-brand-mauve italic">{t.lastUpdated(formatDate(updated))}</p>}
            {children}

            <Reveal className="mt-16 bg-brand-blush px-6 py-10 text-center sm:px-10">
              <RevealText as="h2" text={t.stillQuestions.title} className="text-[1.625rem] leading-tight" />
              <RevealText text={t.stillQuestions.body} delay={0.2} className="mx-auto mt-3 max-w-md text-[1.25rem] leading-relaxed text-brand-mauve" />
              <ButtonLink href={routes.contact} variant="outline" className="mt-6">
                {t.stillQuestions.cta}
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </div>
    </>
  );
}

export interface InfoSection {
  readonly heading: string;
  readonly body: readonly string[];
  readonly list?: readonly string[];
}

/** Renders copy sections (h2 + paragraphs + optional list). */
export function InfoSections({ sections }: { sections: readonly InfoSection[] }) {
  return (
    <div className="space-y-12">
      {sections.map((s) => (
        <section key={s.heading}>
          <RevealText as="h2" text={s.heading} className="text-[1.5rem] leading-snug lg:text-[1.75rem]" />
          <span aria-hidden className="mt-4 block h-px w-6 bg-brand-rose" />
          <div className="mt-5 max-w-[48rem] space-y-4 text-[1.25rem] leading-[1.85] text-brand-burgundy/85">
            {s.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {s.list && (
              <ul className="space-y-2 pl-5 marker:text-brand-rose [list-style:disc]">
                {s.list.map((li) => (
                  <li key={li}>{li}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
