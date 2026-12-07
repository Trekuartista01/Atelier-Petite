import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { SettingsPage } from "@/components/admin/pages/SettingsPage";

export const metadata: Metadata = { title: sq.admin.settings.title };

export default function Page() {
  return <SettingsPage />;
}
