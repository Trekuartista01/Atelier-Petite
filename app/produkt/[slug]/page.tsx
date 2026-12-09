import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProductBySlug, getProductSlugs } from "@/lib/data";
import { isPlaceholderImage } from "@/lib/product";
import { routes } from "@/lib/routes";
import { SinglePageOfProduct } from "@/components/pages/SinglePageOfProduct";
import { ProductPageSkeleton } from "@/components/product/ProductPageSkeleton";

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  // Cache Components needs at least one param at build time; an empty catalogue builds a 404 placeholder.
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "pa-produkte" }];
}

export async function generateMetadata({ params }: PageProps<"/produkt/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound(); // before the page streams, so crawlers get a real 404 status
  const images = product.images.filter((i) => !isPlaceholderImage(i));
  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: routes.product(product.slug) },
    openGraph: { type: "website", url: routes.product(product.slug), title: product.name, description: product.description, images },
  };
}

/*
 * Which product it is (params) is read inside <Suspense>, so a click on a product shows the page frame
 * (ProductPageSkeleton) at once instead of waiting for the server: instant navigation. Products known at build time
 * are still prerendered in full; the product data itself is cached (lib/data).
 */
export default function Page({ params }: PageProps<"/produkt/[slug]">) {
  return (
    <Suspense fallback={<ProductPageSkeleton />}>
      <ProductForSlug params={params} />
    </Suspense>
  );
}

async function ProductForSlug({ params }: { params: PageProps<"/produkt/[slug]">["params"] }) {
  const { slug } = await params;
  return <SinglePageOfProduct slug={slug} />;
}
