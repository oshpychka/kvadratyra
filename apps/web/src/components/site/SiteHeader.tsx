import { t } from "@kvadratura/i18n";
import { BrandMark, buttonStyles } from "@kvadratura/ui";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-8">
      <Link
        href="/"
        className="flex items-center gap-2.5 rounded-sm text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <BrandMark className="size-7" />
        {t("app.name")}
      </Link>
      <nav aria-label={t("site.nav")} className="flex items-center gap-1">
        <Link href="/demo" className={buttonStyles("ghost")}>
          {t("site.demo")}
        </Link>
        <Link
          href="/editor"
          className={`${buttonStyles("secondary")} max-md:hidden`}
        >
          {t("site.openEditor")}
        </Link>
      </nav>
    </header>
  );
}
