import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCollectionBySlug, getCollections } from "@/lib/data";
import { CollectionPage } from "@/components/pages/CollectionPage";
import { CollectionPageSkeleton } from "@/components/collections/CollectionPageSkeleton";
import { routes } from "@/lib/routes";

export async function generateStaticParams() {
  const collections = await getCollections();
  // Cache Components needs at least one param at build time; no collections builds a 404 placeholder.
  return collections.length ? collections.map((c) => ({ slug: c.slug })) : [{ slug: "pa-koleksione" }];
}

export async function generateMetadata({ params }: PageProps<"/koleksionet/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound(); // before the page streams, so crawlers get a real 404 status
  const name = [collection.name, collection.nameAccent].filter(Boolean).join(" ");
  return {
    title: name,
    description: collection.description,
    alternates: { canonical: routes.collection(collection.slug) },
    openGraph: { title: name, description: collection.description, images: [collection.coverImage] },
  };
}

/*
 * Which collection it is (params) is read inside <Suspense>, so a click on a collection shows the page frame
 * (CollectionPageSkeleton) at once instead of waiting for the server: instant navigation. Collections known at build
 * time are still prerendered in full; the data itself is cached (lib/data).
 */
export default function Page({ params }: PageProps<"/koleksionet/[slug]">) {
  return (
    <Suspense fallback={<CollectionPageSkeleton />}>
      <CollectionForSlug params={params} />
    </Suspense>
  );
}

async function CollectionForSlug({ params }: { params: PageProps<"/koleksionet/[slug]">["params"] }) {
  const { slug } = await params;
  return <CollectionPage slug={slug} />;
}
