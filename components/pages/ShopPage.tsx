import { Suspense } from "react";
import { sq } from "@/content/sq";
import { getCategories, getCollections, getProductFilterOptions, getProducts } from "@/lib/data";
import { parseShopParams, toProductFilters } from "@/lib/shop-filters";
import { SIZE_LABELS } from "@/types/shop";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";
import { ShopView } from "@/components/shop/ShopView";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Reads the URL filters (request-time), fetches matching products, renders the client view. */
async function ShopResults({ searchParams }: { searchParams: SearchParams }) {
  const state = parseShopParams(await searchParams);
  const [products, categories, collections, filterOptions] = await Promise.all([
    getProducts(toProductFilters(state)),
    getCategories(),
    getCollections(),
    getProductFilterOptions(),
  ]);

  return (
    <ShopView
      products={products}
      catalogueEmpty={filterOptions.count === 0}
      state={state}
      categories={categories.map(({ slug, name }) => ({ slug, name }))}
      options={{
        sizes: SIZE_LABELS,
        collections: collections.map(({ slug, name, nameAccent }) => ({ slug, name, nameAccent })),
      }}
    />
  );
}

/** /modelet: the title is part of the static shell; results stream in per request. */
export function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <PageHeader title={sq.shop.title} intro={sq.shop.intro} />
      <Suspense
        fallback={
          <div className="container-site pb-20">
            <div className="h-10" />
            <div className="mt-8 h-16 border-y border-brand-burgundy/15 lg:mt-12" />
            <div className="mt-10">
              <ProductGridSkeleton />
            </div>
          </div>
        }
      >
        <ShopResults searchParams={searchParams} />
      </Suspense>
    </>
  );
}
