/*
 * Per-user data now comes from Supabase:
 *  - orders: lib/account/orders.ts (server-only, reads the session user)
 *  - profile, addresses, wishlist: components/auth/SupabaseAuthSync.tsx + app/llogaria/actions.ts
 * Nothing per-user is exported from lib/data (it is also used by cached catalogue code).
 */
export {};
