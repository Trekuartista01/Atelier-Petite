import type { UserRole } from "@/types/shop";

/**
 * UI only: whether to show admin links. The role comes from the server (profiles.role, read by
 * lib/auth/server.ts), never from localStorage or user_metadata. It grants nothing: the /admin
 * layout runs requireAdmin() on the server, and RLS refuses admin writes without is_admin_mfa().
 */
export function isAdminUser(role: UserRole | null | undefined): boolean {
  return role === "admin";
}
