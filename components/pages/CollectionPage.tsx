import { notFound } from "next/navigation";
import { sq } from "@/content/sq";
import { getCollectionBySlug, getCollections, getProducts } from "@/lib/data";
import { FrameReveal } from "@/components/ui/FrameReveal";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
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
          <RevealText
            as="h1"
            id="collection-title"
            text={collection.name}
            accent={collection.nameAccent}
            accentClassName="block text-brand-mauve"
            className="mt-5 text-[3rem] leading-[1.05] lg:text-[4.25rem]"
          />
          <RevealText text={collection.description} delay={0.25} className="mt-7 text-[1.25rem] leading-[1.8] lg:text-[1.25rem]" />
          <p className="mt-8 text-[1rem] tracking-[0.2em] text-brand-mauve uppercase">
            {sq.common.models(products.length)}
            {collection.season && (
              <>
                <span aria-hidden className="mx-3">·</span>
                {collection.season}
              </>
            )}
          </p>
        </Reveal>
        {/* Opens from a small frame in the centre, like the collections on the homepage */}
        <div className="relative order-1 aspect-[4/5] lg:order-2 lg:aspect-auto lg:h-[min(76svh,44rem)]">
          <FrameReveal src={collection.coverImage} immediate priority sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0" />
        </div>
      </section>

      <section aria-labelledby="collection-products" className="rise-on-view container-site pb-20 lg:pb-28">
        <div className="mb-8 flex items-end justify-between border-b border-brand-burgundy/15 pb-4 lg:mb-10">
          <RevealText as="h2" id="collection-products" text={sq.collections.productsIn} className="text-[1.625rem] lg:text-[1.875rem]" />
          <p className="text-[1.25rem] text-brand-mauve">{sq.shop.results(products.length)}</p>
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
            <RevealText as="h2" id="other-collections" text={sq.collections.otherCollections} className="text-[2rem] lg:text-[2.875rem]" />
            {/* Smaller cards than on /koleksionet (~450px), centred with wide gaps */}
            <ul className="mx-auto mt-10 flex max-w-[96rem] flex-wrap justify-center gap-x-12 gap-y-16 lg:mt-12 lg:gap-x-24 xl:gap-x-32">
              {others.map((c) => (
                <li key={c.id} className="w-full max-w-[28rem] sm:w-[calc(50%-1.5rem)] lg:w-[28rem]">
                  <CollectionCard collection={c} sizes="(min-width: 640px) 450px, 100vw" compact />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
