import { t, tCount } from "@kvadratura/i18n";
import type { Dismissals } from "@kvadratura/model";
import {
  countByLevel,
  splitByVisibility,
  type Finding,
} from "@kvadratura/rules";
import { cx, Island } from "@kvadratura/ui";
import { CircleCheck } from "lucide-react";

type ChecksSummaryProps = {
  findings: Finding[];
  dismissals: Dismissals;
};

const dots = {
  error: "bg-error",
  warning: "bg-warning",
  hint: "bg-hint",
} as const;

export function ChecksSummary({ findings, dismissals }: ChecksSummaryProps) {
  const counts = countByLevel(splitByVisibility(findings, dismissals).visible);
  const entries = (
    [
      ["error", tCount("plural.errors", counts.error), counts.error],
      ["warning", tCount("plural.warnings", counts.warning), counts.warning],
      ["hint", tCount("plural.hints", counts.hint), counts.hint],
    ] as const
  ).filter(([, , count]) => count > 0);

  return (
    <Island className="flex h-11 items-center gap-3 px-3.5">
      <h2 className="text-control font-semibold">{t("checks.title")}</h2>
      <span aria-hidden="true" className="h-5 w-px bg-line" />
      {entries.length === 0 ? (
        <span className="flex items-center gap-1.5 text-control text-ink-muted">
          <CircleCheck aria-hidden="true" className="size-4 text-success" />
          {t("checks.empty")}
        </span>
      ) : (
        <ul className="flex items-center gap-3">
          {entries.map(([level, text, count]) => (
            <li
              key={level}
              className="flex items-center gap-1.5 text-control text-ink"
            >
              <span
                aria-hidden="true"
                className={cx("size-2 rounded-full", dots[level])}
              />
              <span className="tabular-nums">{count}</span>
              <span className="text-ink-muted">{text}</span>
            </li>
          ))}
        </ul>
      )}
    </Island>
  );
}
