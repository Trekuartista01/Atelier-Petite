import { Suspense } from "react";
import Link from "next/link";
import { sq } from "@/content/sq";
import { RevealText } from "@/components/ui/RevealText";
import { routes } from "@/lib/routes";
import { getProducts } from "@/lib/data";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { SearchForm } from "@/components/search/SearchForm";

const t = sq.search;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function Suggestions() {
  return (
    <div className="mt-10 text-center">
      <p className="eyebrow text-[1rem] text-brand-mauve">{t.suggestionsLabel}</p>
      <ul className="mt-4 flex flex-wrap justify-center gap-2">
        {t.suggestions.map((s) => (
          <li key={s}>
            <Link
              href={`${routes.search}?q=${encodeURIComponent(s)}`}
              className="inline-block border border-brand-burgundy/25 px-4 py-2 text-[1.25rem] transition-colors duration-300 hover:border-brand-burgundy hover:bg-brand-burgundy hover:text-brand-cream"
            >
              {s}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Request-time part: reads ?q= and filters the catalogue (client-side mock search via lib/data). */
async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 100) ?? "";

  if (!query) {
    return (
      <>
        <div className="container-site">
          <SearchForm autoFocus />
          <p className="mt-6 text-center text-[1.25rem] text-brand-mauve">{t.prompt}</p>
          <Suggestions />
        </div>
      </>
    );
  }

  const products = await getProducts({ query });

  return (
    <>
      <div className="container-site">
        <SearchForm defaultValue={query} />
      </div>
      <section aria-labelledby="search-results" style={{ "--intro-delay": "0.15s" } as React.CSSProperties} className="intro container-site mt-14 lg:mt-20">
        <div className="mb-8 flex items-baseline justify-between gap-4 border-b border-brand-burgundy/15 pb-4">
          <h2 id="search-results" className="text-[1.5rem] leading-snug lg:text-[1.875rem]">
            {products.length ? t.resultsFor(query) : t.empty.title(query)}
          </h2>
          <p className="shrink-0 text-[1.25rem] text-brand-mauve" role="status">
            {t.count(products.length)}
          </p>
        </div>
        {products.length ? (
          <ProductGrid products={products} />
        ) : (
          <div className="py-6 text-center">
            <p className="text-[1.25rem] text-brand-mauve">{t.empty.body}</p>
            <Suggestions />
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href={routes.shop}>{t.empty.shop}</ButtonLink>
              <ButtonLink href={routes.collections} variant="outline">
                {t.empty.collections}
              </ButtonLink>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

/** /kerko */
export function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="pt-12 pb-20 lg:pt-20 lg:pb-28">
      <RevealText as="h1" text={t.title} className="mb-10 text-center text-[2.5rem] leading-[1.1] lg:mb-14 lg:text-[3.5rem]" />
      <Suspense
        fallback={
          <div className="container-site">
            <div className="h-[3.25rem] border-b border-brand-burgundy/40" />
            <div className="mt-14 lg:mt-20">
              <ProductGridSkeleton count={4} />
            </div>
          </div>
        }
      >
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
