import Link from "next/link";
import { notFound } from "next/navigation";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCategories, getProductBySlug, getProductReviews, getRelatedProducts, summarizeReviews } from "@/lib/data";
import { ProductReviews } from "@/components/reviews/ProductReviews";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Reveal } from "@/components/ui/Reveal";

/** /produkt/[slug]: catalog detail page. */
export async function SinglePageOfProduct({ slug }: { slug: string }) {
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, categories, reviews] = await Promise.all([getRelatedProducts(product.id, 4), getCategories(), getProductReviews(product.id)]);
  const reviewSummary = summarizeReviews(reviews);
  const category = categories.find((c) => c.slug === product.category);
  const parent = { label: sq.nav.shop, href: routes.shop };

  return (
    <>
      <JsonLd
        data={[
          productJsonLd(product, reviewSummary),
          breadcrumbJsonLd([
            { name: sq.nav.home, path: routes.home },
            { name: parent.label, path: parent.href },
            ...(category ? [{ name: category.name, path: routes.shopCategory(category.slug) }] : []),
            { name: product.name, path: routes.product(product.slug) },
          ]),
        ]}
      />

      <div className="container-site pt-5 pb-20 lg:pt-8 lg:pb-28">
        <nav aria-label={sq.product.breadcrumb} className="mb-5 lg:mb-8">
          <ol className="flex flex-wrap items-center gap-x-2 text-[0.75rem] text-brand-mauve">
            <li>
              <Link href={routes.home} className="hover:text-brand-burgundy">
                {sq.nav.home}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={parent.href} className="hover:text-brand-burgundy">
                {parent.label}
              </Link>
            </li>
            {category && (
              <>
                <li aria-hidden>/</li>
                <li>
                  <Link href={routes.shopCategory(category.slug)} className="hover:text-brand-burgundy">
                    {category.name}
                  </Link>
                </li>
              </>
            )}
            <li aria-hidden className="max-sm:hidden">
              /
            </li>
            <li aria-current="page" className="text-brand-burgundy max-sm:hidden">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-2 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14 xl:gap-20">
          <ProductGallery images={product.images} name={product.name} />
          <div className="md:sticky md:top-[calc(var(--header-h)+1.5rem)] md:self-start lg:top-[calc(var(--header-h)+2rem)]">
            <ProductPurchase product={product} rating={reviewSummary.count ? { average: reviewSummary.average, count: reviewSummary.count } : undefined} />
          </div>
        </div>
      </div>

      <ProductReviews productId={product.id} reviews={reviews} summary={reviewSummary} />

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="border-t border-brand-burgundy/15 py-16 lg:py-24">
          <div className="container-site">
            <Reveal>
              <h2 id="related-title" className="text-[1.75rem] leading-tight lg:text-[2.5rem]">
                {sq.product.related}
              </h2>
            </Reveal>
            <ProductGrid products={related} className="mt-10 lg:mt-12" />
          </div>
        </section>
      )}
    </>
  );
}
