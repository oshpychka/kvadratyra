import { t } from "@kvadratura/i18n";
import Link from "next/link";

const links = [
  { href: "/privacy", label: "footer.privacy" },
  { href: "/terms", label: "footer.terms" },
  { href: "/licenses", label: "footer.licenses" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1fr_auto] md:px-8">
        <p className="max-w-xl text-sm text-ink-muted">
          {t("landing.disclaimer")}
        </p>
        <nav aria-label={t("footer.legal")}>
          <ul className="flex flex-col gap-2 text-sm">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {t(link.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-sm text-ink-subtle">
          © {new Date().getFullYear()} {t("app.name")}
        </p>
      </div>
    </footer>
  );
}
