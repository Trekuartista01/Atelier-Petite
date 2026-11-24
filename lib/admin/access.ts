import { showDevTools } from "@/lib/dev";
import type { UserProfile } from "@/types/shop";

/**
 * Who may open /admin.
 *
 * MILESTONE 1 (mock): any signed-in user while dev tools are on, or an email in ADMIN_EMAILS.
 * This is a UI gate only. MILESTONE 2: `profiles.role = 'admin'` checked server-side, and the
 * database refuses admin writes from anyone else (RLS policies using is_admin(), see supabase/migrations).
 */
// TODO(client): the admin email address(es).
const ADMIN_EMAILS: string[] = [];

export function isAdminUser(user: Pick<UserProfile, "email"> | null): boolean {
  if (!user) return false;
  return showDevTools || ADMIN_EMAILS.includes(user.email.toLowerCase());
}
