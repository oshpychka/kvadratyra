import { t } from "@kvadratura/i18n";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonSection } from "@/components/design-system/ButtonSection";
import { ColorSection } from "@/components/design-system/ColorSection";
import { FeedbackSection } from "@/components/design-system/FeedbackSection";
import { FieldSection } from "@/components/design-system/FieldSection";
import { TypographySection } from "@/components/design-system/TypographySection";

export const metadata: Metadata = {
  title: t("ds.title"),
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      <h1 className="pb-4 text-3xl font-semibold">{t("ds.title")}</h1>
      <ColorSection />
      <TypographySection />
      <ButtonSection />
      <FieldSection />
      <FeedbackSection />
    </main>
  );
}
