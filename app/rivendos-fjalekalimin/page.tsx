import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { sq } from "@/content/sq";
import { RECOVERY_COOKIE } from "@/lib/auth/constants";
import { getCurrentUser } from "@/lib/auth/server";
import { ResetPasswordPage, ResetPasswordUnavailable } from "@/components/pages/AuthPages";

export const metadata: Metadata = {
  title: sq.meta.resetPassword.title,
  description: sq.meta.resetPassword.description,
  robots: { index: false },
};

/** The form only shows inside a recovery session (see app/auth/callback/route.ts); otherwise "ask for a new link". */
export default function Page() {
  return (
    <Suspense fallback={<div className="container-site py-24" aria-busy="true" />}>
      <ResetGate />
    </Suspense>
  );
}

async function ResetGate() {
  const cookieStore = await cookies();
  const user = await getCurrentUser();
  const valid = Boolean(user && cookieStore.get(RECOVERY_COOKIE)?.value === user.id);
  return valid ? <ResetPasswordPage /> : <ResetPasswordUnavailable />;
}
