import { licenses } from "@kvadratura/catalog";
import { t } from "@kvadratura/i18n";
import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: t("licenses.title") };

export default function LicensesPage() {
  return (
    <LegalPage title={t("licenses.title")}>
      <p className="text-lg text-ink-muted">{t("licenses.lead")}</p>
      <ul className="divide-y divide-line border-y border-line">
        {licenses.map((entry) => (
          <li key={entry.id} className="flex flex-col gap-1 py-4">
            <p className="text-xs font-medium tracking-wide text-ink-subtle uppercase">
              {t(`licenses.kind.${entry.kind}`)}
            </p>
            <p className="text-base font-semibold">{entry.title}</p>
            <p className="text-sm text-ink-muted">
              {t("licenses.author")}: {entry.author} · {t("licenses.license")}:{" "}
              {entry.license} ·{" "}
              <a
                href={entry.source}
                rel="noopener noreferrer"
                className="rounded-sm text-accent-ink underline underline-offset-4 hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
              >
                {t("licenses.source")}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </LegalPage>
  );
}
