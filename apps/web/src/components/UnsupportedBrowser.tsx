import { t } from "@kvadratura/i18n";
import { buttonStyles } from "@kvadratura/ui";
import Link from "next/link";
import type { BrowserSupport } from "@/lib/browser-support";

const browsers = [
  { name: "Chrome", href: "https://www.google.com/chrome/" },
  { name: "Safari", href: "https://www.apple.com/safari/" },
  { name: "Firefox", href: "https://www.mozilla.org/firefox/new/" },
  { name: "Edge", href: "https://www.microsoft.com/edge" },
];

export function UnsupportedBrowser({
  support,
}: {
  support: Exclude<BrowserSupport, "supported">;
}) {
  const outdated = support === "outdated";
  return (
    <main
      id="main"
      className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-4 py-16"
    >
      <h1 className="text-3xl font-semibold text-balance">
        {t(outdated ? "browser.title" : "browser.noWebgl")}
      </h1>
      <p className="text-lg text-ink-muted">
        {t(outdated ? "browser.outdated" : "browser.noWebglText")}
      </p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {browsers.map((browser) => (
          <li key={browser.name}>
            <a
              href={browser.href}
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center rounded-md border border-line text-base font-medium transition-colors hover:border-accent hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-accent"
            >
              {browser.name}
            </a>
          </li>
        ))}
      </ul>
      <div>
        <Link href="/" className={buttonStyles("secondary")}>
          {t("browser.home")}
        </Link>
      </div>
    </main>
  );
}
