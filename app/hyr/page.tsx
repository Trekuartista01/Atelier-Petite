import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { LoginPage } from "@/components/pages/AuthPages";

export const metadata: Metadata = {
  title: sq.meta.login.title,
  description: sq.meta.login.description,
  robots: { index: false },
};

export default function Page() {
  return <LoginPage />;
}
