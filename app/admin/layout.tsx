import type { Metadata } from "next";
import { Suspense } from "react";
import { sq } from "@/content/sq";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: { default: sq.admin.meta.title, template: `%s · ${sq.admin.brand}` },
  description: sq.admin.meta.description,
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-10 text-center text-sm text-brand-mauve">{sq.admin.access.checking}</p>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
