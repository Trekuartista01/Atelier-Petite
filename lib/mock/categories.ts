import type { Category } from "@/types/shop";

/** Final category list (confirmed by the client). "Komplete" = curated skirt + top combos, sold as one product. */
export const mockCategories: Category[] = [
  { id: "cat-1", slug: "fustane", name: "Fustane", sortOrder: 1 },
  { id: "cat-2", slug: "funde", name: "Funde", sortOrder: 2 },
  { id: "cat-3", slug: "bluza", name: "Bluza", sortOrder: 3 },
  { id: "cat-4", slug: "komplete", name: "Komplete", sortOrder: 4 },
];
