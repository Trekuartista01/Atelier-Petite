import Image from "next/image";
import { notFound } from "next/navigation";
import { sq } from "@/content/sq";
import { getCollectionBySlug, getCollections, getProducts } from "@/lib/data";
import { Reveal } from "@/components/ui/Reveal";
import { ProductGrid } from "@/components/product/ProductGrid";
import { CollectionCard } from "@/components/collections/CollectionCard";

/** /koleksionet/[slug]: collection intro + its products + other collections. */
export async function CollectionPage({ slug }: { slug: string }) {
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  const [products, all] = await Promise.all([getProducts({ collection: collection.slug }), getCollections()]);
  const others = all.filter((c) => c.slug !== collection.slug);

  return (
    <>
      <section aria-labelledby="collection-title" className="container-site grid items-center gap-10 pt-10 pb-16 lg:grid-cols-2 lg:gap-16 lg:pt-16 lg:pb-24">
        <Reveal immediate className="order-2 lg:order-1">
          {collection.eyebrow && <p className="eyebrow text-brand-mauve">{collection.eyebrow}</p>}
          <h1 id="collection-title" className="mt-5 text-[2.75rem] leading-[1.05] lg:text-[4rem]">
            {collection.name}
            {collection.nameAccent && <em className="block text-brand-mauve">{collection.nameAccent}</em>}
          </h1>
          <p className="mt-7 text-[0.9375rem] leading-[1.8] lg:text-base">{collection.description}</p>
          <p className="mt-8 text-[0.6875rem] tracking-[0.2em] text-brand-mauve uppercase">
            {sq.common.models(products.length)}
            {collection.season && (
              <>
                <span aria-hidden className="mx-3">·</span>
                {collection.season}
              </>
            )}
          </p>
        </Reveal>
        <Reveal immediate delay={0.15} className="relative order-1 aspect-[4/5] overflow-hidden lg:order-2 lg:aspect-auto lg:h-[min(76svh,44rem)]">
          <Image src={collection.coverImage} alt="" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </Reveal>
      </section>

      <section aria-labelledby="collection-products" className="rise-on-view container-site pb-20 lg:pb-28">
        <div className="mb-8 flex items-end justify-between border-b border-brand-burgundy/15 pb-4 lg:mb-10">
          <h2 id="collection-products" className="text-2xl lg:text-[1.75rem]">
            {sq.collections.productsIn}
          </h2>
          <p className="text-sm text-brand-mauve">{sq.shop.results(products.length)}</p>
        </div>
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <p className="py-16 text-center text-brand-mauve">{sq.collections.empty}</p>
        )}
      </section>

      {others.length > 0 && (
        <section aria-labelledby="other-collections" className="rise-on-view bg-brand-blush py-16 lg:py-24">
          <div className="container-site">
            <h2 id="other-collections" className="text-[1.875rem] lg:text-[2.625rem]">
              {sq.collections.otherCollections}
            </h2>
            <ul className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2">
              {others.map((c) => (
                <li key={c.id}>
                  <CollectionCard collection={c} sizes="(min-width: 768px) 50vw, 100vw" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
