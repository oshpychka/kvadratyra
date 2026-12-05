import { t } from "@kvadratura/i18n";
import type { Metadata } from "next";
import { EditorLoader } from "@/components/EditorLoader";
import { OfflineSupport } from "@/components/OfflineSupport";

export const metadata: Metadata = {
  title: t("meta.editorTitle"),
  robots: { index: false, follow: false },
};

export default function EditorPage() {
  const production = process.env.NODE_ENV === "production";
  return (
    <>
      <EditorLoader showDevTools={!production} />
      {production && <OfflineSupport />}
    </>
  );
}
