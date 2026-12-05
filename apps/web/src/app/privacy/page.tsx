import { t, tList } from "@kvadratura/i18n";
import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { Paragraphs } from "@/components/site/Paragraphs";

export const metadata: Metadata = { title: t("privacy.title") };

export default function PrivacyPage() {
  return (
    <LegalPage title={t("privacy.title")}>
      <Paragraphs items={tList("privacy.body")} />
    </LegalPage>
  );
}
