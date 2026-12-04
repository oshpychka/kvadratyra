import { t, tCount } from "@kvadratura/i18n";
import {
  countByLevel,
  splitByVisibility,
  type Finding,
} from "@kvadratura/rules";
import type { Dismissals } from "@kvadratura/model";
import { LevelBadge } from "@kvadratura/ui";

type ChecksSummaryProps = {
  findings: Finding[];
  dismissals: Dismissals;
};

export function ChecksSummary({ findings, dismissals }: ChecksSummaryProps) {
  const counts = countByLevel(splitByVisibility(findings, dismissals).visible);
  const isClean = counts.error + counts.warning + counts.hint === 0;
  return (
    <section
      aria-label={t("checks.title")}
      className="flex flex-wrap items-center gap-2"
    >
      <span className="text-sm font-medium text-ink-muted">
        {t("checks.title")}
      </span>
      {isClean && (
        <span className="text-sm text-ink-subtle">{t("checks.empty")}</span>
      )}
      {counts.error > 0 && (
        <LevelBadge
          level="error"
          text={tCount("plural.errors", counts.error)}
        />
      )}
      {counts.warning > 0 && (
        <LevelBadge
          level="warning"
          text={tCount("plural.warnings", counts.warning)}
        />
      )}
      {counts.hint > 0 && (
        <LevelBadge level="hint" text={tCount("plural.hints", counts.hint)} />
      )}
    </section>
  );
}
