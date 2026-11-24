import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Product photos are served from /public for now; Supabase Storage gets added in Milestone 2.
    qualities: [75, 85],
  },
};

export default nextConfig;
