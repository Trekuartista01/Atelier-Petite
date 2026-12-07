import { Suspense } from "react";
import { requireUser } from "@/lib/auth/server";
import { AccountShell } from "@/components/account/AccountShell";

/**
 * Account area. The server checks the session before anything renders (requireUser), so no
 * account HTML reaches a logged-out visitor. AccountShell's client redirect stays as a UX fallback.
 * The check reads cookies, so it sits inside <Suspense> (cacheComponents).
 */
export default function AccountLayout({ children }: LayoutProps<"/llogaria">) {
  return (
    <Suspense fallback={<div className="container-site py-24" aria-busy="true" />}>
      <AccountGate>{children}</AccountGate>
    </Suspense>
  );
}

async function AccountGate({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <AccountShell>{children}</AccountShell>;
}
