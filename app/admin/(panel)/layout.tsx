import { Suspense } from "react";
import { sq } from "@/content/sq";
import { requireAdmin } from "@/lib/auth/server";
import { AdminShell } from "@/components/admin/AdminShell";

/**
 * Admin panel. The server checks the admin role and MFA (aal2) before anything renders
 * (requireAdmin): non-admins get the not-found page, an admin without MFA goes to /admin/mfa.
 * The check reads cookies, so it sits inside <Suspense> (cacheComponents).
 */
export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-10 text-center text-sm text-brand-mauve">{sq.admin.access.checking}</p>}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <AdminShell email={user.email ?? ""} role="admin">
      {children}
    </AdminShell>
  );
}
