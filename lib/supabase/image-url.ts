import { supabaseUrl } from "@/lib/supabase/config";

/**
 * Storage paths ("products/x.jpg") → public URLs; full URLs and site paths ("/images/…") pass through.
 * Products and orders both store the path. Safe on server and client.
 */
export function imageUrl(src: string): string {
  if (!src || src.startsWith("/") || /^https?:\/\//.test(src)) return src;
  return supabaseUrl ? `${supabaseUrl}/storage/v1/object/public/product-images/${encodeURI(src)}` : src;
}
