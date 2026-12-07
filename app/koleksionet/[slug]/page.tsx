import type { Metadata } from "next";
import { getCollectionBySlug, getCollections } from "@/lib/data";
import { CollectionPage } from "@/components/pages/CollectionPage";
import { routes } from "@/lib/routes";

export async function generateStaticParams() {
  const collections = await getCollections();
  // Cache Components needs at least one param at build time; no collections builds a 404 placeholder.
  return collections.length ? collections.map((c) => ({ slug: c.slug })) : [{ slug: "pa-koleksione" }];
}

export async function generateMetadata({ params }: PageProps<"/koleksionet/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return {};
  const name = [collection.name, collection.nameAccent].filter(Boolean).join(" ");
  return {
    title: name,
    description: collection.description,
    alternates: { canonical: routes.collection(collection.slug) },
    openGraph: { title: name, description: collection.description, images: [collection.coverImage] },
  };
}

export default async function Page({ params }: PageProps<"/koleksionet/[slug]">) {
  const { slug } = await params;
  return <CollectionPage slug={slug} />;
}
