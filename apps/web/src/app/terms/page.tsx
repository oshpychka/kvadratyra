import { t, tList } from "@kvadratura/i18n";
import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { Paragraphs } from "@/components/site/Paragraphs";

export const metadata: Metadata = { title: t("terms.title") };

export default function TermsPage() {
  return (
    <LegalPage title={t("terms.title")}>
      <Paragraphs items={tList("terms.body")} />
    </LegalPage>
  );
}
