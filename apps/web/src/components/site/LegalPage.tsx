import { t } from "@kvadratura/i18n";
import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

type LegalPageProps = { title: string; children: ReactNode };

export function LegalPage({ title, children }: LegalPageProps) {
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-10 pb-20 md:px-8"
      >
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-ink-subtle">{t("legal.updated")}</p>
        </div>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
