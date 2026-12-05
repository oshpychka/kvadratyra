import { t } from "@kvadratura/i18n";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: t("app.name"), template: `%s | ${t("app.name")}` },
  description: t("meta.description"),
  openGraph: {
    type: "website",
    locale: "uk_UA",
    siteName: t("app.name"),
    images: [
      {
        url: "/images/og.jpg",
        width: 1200,
        height: 630,
        alt: t("hero.imageAlt"),
      },
    ],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  preload("/fonts/onest-cyrillic.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "",
  });
  return (
    <html lang="uk">
      <body className="font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-(--z-index-modal) focus:rounded-md focus:bg-canvas focus:px-4 focus:py-3 focus:shadow-pop"
        >
          {t("app.skipToContent")}
        </a>
        {children}
      </body>
    </html>
  );
}
