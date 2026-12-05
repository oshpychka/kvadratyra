import { t } from "@kvadratura/i18n";
import { buttonStyles } from "@kvadratura/ui";
import Link from "next/link";

export function ClosingCall() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 md:px-8">
      <div className="flex flex-col items-start gap-5 rounded-lg bg-accent-soft p-8 md:flex-row md:items-center md:justify-between md:p-12">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
            {t("cta.title")}
          </h2>
          <p className="max-w-lg text-base text-ink-muted">{t("cta.text")}</p>
        </div>
        <Link href="/editor" className={buttonStyles("primary")}>
          {t("landing.cta")}
        </Link>
      </div>
    </section>
  );
}
