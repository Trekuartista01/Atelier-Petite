import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { ProductEditorPage } from "@/components/admin/pages/ProductEditorPage";
import { getEditorOptions } from "../editor-data";

export const metadata: Metadata = { title: sq.admin.editor.newTitle };

export default async function Page() {
  return <ProductEditorPage {...await getEditorOptions()} />;
}
