import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { ForgotPasswordPage } from "@/components/pages/AuthPages";

export const metadata: Metadata = {
  title: sq.meta.forgotPassword.title,
  description: sq.meta.forgotPassword.description,
  robots: { index: false },
};

export default function Page() {
  return <ForgotPasswordPage />;
}
