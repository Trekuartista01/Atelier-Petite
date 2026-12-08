import Link from "next/link";
import { notFound } from "next/navigation";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCategories, getProductBySlug, getRelatedProducts, getShopSettings } from "@/lib/data";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";

/** /produkt/[slug]: catalog detail page. */
export async function SinglePageOfProduct({ slug }: { slug: string }) {
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, categories, settings] = await Promise.all([getRelatedProducts(product.id, 4), getCategories(), getShopSettings()]);
  const category = categories.find((c) => c.slug === product.category);
  const parent = { label: sq.nav.shop, href: routes.shop };

  return (
    <>
      <JsonLd
        data={[
          productJsonLd(product, settings),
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
          <ol className="flex flex-wrap items-center gap-x-2 text-[1rem] text-brand-mauve">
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

        {/* Desktop: the photo column is as wide as the photo and both columns sit centred together, so no gap opens in the middle. */}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-2 lg:grid-cols-[auto_minmax(0,36rem)] lg:justify-center lg:gap-14 xl:grid-cols-[auto_minmax(0,38rem)] xl:gap-20">
          <div className="intro min-w-0">
            <ProductGallery images={product.images} name={product.name} />
          </div>
          <div style={{ "--intro-delay": "0.15s" } as React.CSSProperties} className="intro md:sticky md:top-[calc(var(--header-h)+1.5rem)] md:self-start lg:top-[calc(var(--header-h)+2rem)]">
            <ProductPurchase product={product} />
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="rise-on-view border-t border-brand-burgundy/15 py-16 lg:py-24">
          <div className="container-site">
            <Reveal>
              <RevealText as="h2" id="related-title" text={sq.product.related} className="text-[1.875rem] leading-tight lg:text-[2.75rem]" />
            </Reveal>
            <ProductGrid products={related} className="mt-10 lg:mt-12" />
          </div>
        </section>
      )}
    </>
  );
}
