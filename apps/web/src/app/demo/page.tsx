import { t } from "@kvadratura/i18n";
import type { Metadata } from "next";
import { DemoLoader } from "@/components/DemoLoader";

export const metadata: Metadata = {
  title: t("demo.title"),
  robots: { index: false, follow: false },
};

export default function DemoPage() {
  return <DemoLoader />;
}
