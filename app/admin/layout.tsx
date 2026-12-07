import type { Metadata } from "next";
import { sq } from "@/content/sq";

export const metadata: Metadata = {
  title: { default: sq.admin.meta.title, template: `%s · ${sq.admin.brand}` },
  description: sq.admin.meta.description,
  robots: { index: false, follow: false },
};

/**
 * Admin CMS. The access checks live one level down, so /admin/mfa can sit outside the guarded frame:
 *  - (panel)/layout.tsx: requireAdmin() = admin role + MFA (aal2) → AdminShell.
 *  - mfa/page.tsx: requireAdmin({ mfa: false }) = admin role only, to enrol / verify the second factor.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
