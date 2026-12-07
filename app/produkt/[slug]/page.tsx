import type { Metadata } from "next";
import { getProductBySlug, getProductSlugs } from "@/lib/data";
import { isPlaceholderImage } from "@/lib/product";
import { routes } from "@/lib/routes";
import { SinglePageOfProduct } from "@/components/pages/SinglePageOfProduct";

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  // Cache Components needs at least one param at build time; an empty catalogue builds a 404 placeholder.
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "pa-produkte" }];
}

export async function generateMetadata({ params }: PageProps<"/produkt/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const images = product.images.filter((i) => !isPlaceholderImage(i));
  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: routes.product(product.slug) },
    openGraph: { type: "website", url: routes.product(product.slug), title: product.name, description: product.description, images },
  };
}

export default async function Page({ params }: PageProps<"/produkt/[slug]">) {
  const { slug } = await params;
  return <SinglePageOfProduct slug={slug} />;
}
