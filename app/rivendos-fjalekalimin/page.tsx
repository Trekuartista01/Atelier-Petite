import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { ResetPasswordPage } from "@/components/pages/AuthPages";

export const metadata: Metadata = {
  title: sq.meta.resetPassword.title,
  description: sq.meta.resetPassword.description,
  robots: { index: false },
};

export default function Page() {
  return <ResetPasswordPage />;
}
