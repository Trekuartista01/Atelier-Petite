import { mockOrders } from "@/lib/mock/orders";
import { mockProducts } from "@/lib/mock/products";
import { mockReviews } from "@/lib/mock/reviews";
import { mockSettings } from "@/lib/mock/settings";

/**
 * MILESTONE 1 ONLY: seed data for the admin's in-browser stand-in backend (store/admin.ts).
 * Client-safe (no server-only imports). Milestone 2: delete; the admin reads Supabase.
 */
export function getAdminSeed() {
  return {
    products: structuredClone(mockProducts),
    orders: structuredClone(mockOrders),
    reviews: structuredClone(mockReviews),
    settings: structuredClone(mockSettings),
  };
}
