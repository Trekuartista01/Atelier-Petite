import { getCategories, getCollections } from "@/lib/data";

/** Category + collection options for the product editor. */
export async function getEditorOptions() {
  const [categories, collections] = await Promise.all([getCategories(), getCollections()]);
  return {
    categories: categories.map(({ slug, name }) => ({ slug, name })),
    collections: collections.map(({ slug, name, nameAccent }) => ({ slug, name, nameAccent })),
  };
}
