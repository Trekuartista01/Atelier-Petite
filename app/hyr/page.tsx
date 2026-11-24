import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { getDemoAccount } from "@/lib/data";
import { LoginPage } from "@/components/pages/AuthPages";

export const metadata: Metadata = {
  title: sq.meta.login.title,
  description: sq.meta.login.description,
  robots: { index: false },
};

export default async function Page() {
  return <LoginPage demo={await getDemoAccount()} />;
}
