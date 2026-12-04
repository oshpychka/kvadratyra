import { t } from "@kvadratura/i18n";
import { buttonStyles } from "@kvadratura/ui";
import Link from "next/link";

export default function HomePage() {
  return (
    <main
      id="main"
      className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-6 px-4 py-16 md:px-8"
    >
      <p className="text-sm font-semibold tracking-wide text-accent-ink uppercase">
        {t("app.name")}
      </p>
      <h1 className="text-4xl leading-tight font-semibold text-balance md:text-5xl">
        {t("landing.title")}
      </h1>
      <p className="max-w-2xl text-lg text-ink-muted">{t("landing.lead")}</p>
      <div>
        <Link href="/editor" className={buttonStyles("primary")}>
          {t("landing.cta")}
        </Link>
      </div>
      <p className="max-w-2xl pt-8 text-sm text-ink-subtle">
        {t("landing.disclaimer")}
      </p>
    </main>
  );
}
