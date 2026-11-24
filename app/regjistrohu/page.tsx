import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { getDemoAccount } from "@/lib/data";
import { RegisterPage } from "@/components/pages/AuthPages";

export const metadata: Metadata = {
  title: sq.meta.register.title,
  description: sq.meta.register.description,
  robots: { index: false },
};

export default async function Page() {
  return <RegisterPage demo={await getDemoAccount()} />;
}
