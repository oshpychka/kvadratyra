import { formatLength, formatPrice, t } from "@kvadratura/i18n";
import { Section } from "./Section";

export function TypographySection() {
  return (
    <Section title={t("ds.typography")}>
      <p className="text-4xl font-semibold">{t("landing.title")}</p>
      <p className="text-xl font-medium">{t("landing.lead")}</p>
      <p className="text-base">{t("ds.glyphs")}</p>
      <p className="text-sm text-ink-muted">{t("landing.disclaimer")}</p>
      <p className="text-base tabular-nums">
        {formatLength(2705)} · {formatLength(11110)} · {formatPrice(119000)}
      </p>
    </Section>
  );
}
