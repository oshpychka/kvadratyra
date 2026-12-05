import { t } from "@kvadratura/i18n";
import { buttonStyles } from "@kvadratura/ui";
import Image from "next/image";
import Link from "next/link";
import heroImage from "../../../public/images/landing/apartment-3d.webp";

export function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-8 pb-16 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-16 lg:pb-24">
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight text-balance md:text-5xl">
          {t("landing.title")}
        </h1>
        <p className="max-w-xl text-lg text-ink-muted">{t("landing.lead")}</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/editor" className={buttonStyles("primary")}>
            {t("landing.cta")}
          </Link>
          <Link href="/demo" className={buttonStyles("secondary")}>
            {t("hero.demo")}
          </Link>
        </div>
        <p className="text-sm text-ink-subtle">{t("hero.note")}</p>
      </div>
      <div className="overflow-hidden rounded-lg bg-surface">
        <Image
          src={heroImage}
          alt={t("hero.imageAlt")}
          priority
          sizes="(min-width: 1024px) 640px, 100vw"
          className="h-auto w-full"
        />
      </div>
    </section>
  );
}
