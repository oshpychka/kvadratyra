import { t } from "@kvadratura/i18n";
import type { Metadata } from "next";
import { EditorLoader } from "@/components/EditorLoader";

export const metadata: Metadata = {
  title: t("meta.editorTitle"),
  robots: { index: false, follow: false },
};

export default function EditorPage() {
  return <EditorLoader showDevTools={process.env.NODE_ENV !== "production"} />;
}
