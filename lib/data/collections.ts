import { cacheLife } from "next/cache";
import { mockCollections } from "@/lib/mock/collections";
import { mockCategories } from "@/lib/mock/categories";
import type { Category, Collection } from "@/types/shop";

export async function getCollections(): Promise<Collection[]> {
  "use cache";
  cacheLife("hours");
  return [...mockCollections].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  "use cache";
  cacheLife("hours");
  return mockCollections.find((c) => c.slug === slug) ?? null;
}

export async function getFeaturedCollection(): Promise<Collection | null> {
  "use cache";
  cacheLife("hours");
  return mockCollections.find((c) => c.isFeatured) ?? null;
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  return [...mockCategories].sort((a, b) => a.sortOrder - b.sortOrder);
}
