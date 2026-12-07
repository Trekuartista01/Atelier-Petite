import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { requireAdmin } from "@/lib/auth/server";
import { AdminMfa } from "@/components/admin/AdminMfa";

export const metadata: Metadata = { title: sq.admin.mfa.metaTitle };

/**
 * Second factor for admins. Outside the (panel) group so an admin at aal1 can reach it.
 * Non-admins still get the not-found page; an admin who already passed MFA goes to the panel.
 */
export default function Page() {
  return (
    <Suspense fallback={<p className="p-10 text-center text-sm text-brand-mauve">{sq.admin.access.checking}</p>}>
      <MfaGate />
    </Suspense>
  );
}

async function MfaGate() {
  const { mfaVerified } = await requireAdmin({ mfa: false });
  if (mfaVerified) redirect(routes.admin.dashboard);
  return <AdminMfa />;
}
