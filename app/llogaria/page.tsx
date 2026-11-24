import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { ProfilePage } from "@/components/pages/account/ProfilePage";

export const metadata: Metadata = {
  title: sq.meta.account.title,
  description: sq.meta.account.description,
  robots: { index: false },
};

export default function Page() {
  return <ProfilePage />;
}
