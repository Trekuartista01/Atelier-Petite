import { cacheLife, cacheTag } from "next/cache";
import { CATALOGUE_TAG, fetchCategories, fetchCollections } from "./source";
import type { Category, Collection } from "@/types/shop";

async function allCollections(): Promise<Collection[]> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("hours");
  return fetchCollections();
}

export async function getCollections(): Promise<Collection[]> {
  return [...(await allCollections())].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  return (await allCollections()).find((c) => c.slug === slug) ?? null;
}

export async function getFeaturedCollection(): Promise<Collection | null> {
  return (await allCollections()).find((c) => c.isFeatured) ?? null;
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("hours");
  return [...(await fetchCategories())].sort((a, b) => a.sortOrder - b.sortOrder);
}
