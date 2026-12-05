import { t } from "@kvadratura/i18n";
import { Camera, FileDown, Ruler, WifiOff } from "lucide-react";
import planImage from "../../../public/images/landing/apartment-plan.webp";
import eveningImage from "../../../public/images/landing/apartment-evening.webp";
import { FeatureRow } from "./FeatureRow";

const extras = [
  { key: "precise", Icon: Ruler },
  { key: "offline", Icon: WifiOff },
  { key: "files", Icon: FileDown },
  { key: "snapshot", Icon: Camera },
] as const;

export function Features() {
  return (
    <section
      aria-labelledby="features-title"
      className="mx-auto max-w-6xl px-4 py-16 md:px-8 lg:py-24"
    >
      <h2 id="features-title" className="text-3xl font-semibold tracking-tight">
        {t("features.title")}
      </h2>
      <div className="mt-10 flex flex-col gap-16 lg:mt-12 lg:gap-20">
        <FeatureRow
          title={t("features.checks.title")}
          text={t("features.checks.text")}
          image={planImage}
          imageAlt={t("features.checks.imageAlt")}
        />
        <FeatureRow
          title={t("features.light.title")}
          text={t("features.light.text")}
          image={eveningImage}
          imageAlt={t("features.light.imageAlt")}
          reversed
        />
        <div>
          <h3 className="sr-only">{t("features.small.title")}</h3>
          <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {extras.map(({ key, Icon }) => (
              <li key={key} className="flex flex-col gap-2">
                <Icon aria-hidden="true" className="size-5 text-accent" />
                <h4 className="text-base font-semibold">
                  {t(`features.${key}.title`)}
                </h4>
                <p className="text-base text-ink-muted">
                  {t(`features.${key}.text`)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
