import { t, type MessageKey } from "@kvadratura/i18n";
import {
  activePlan,
  dismissFinding,
  restoreFinding,
  unmuteRule,
  type Project,
} from "@kvadratura/model";
import {
  splitByVisibility,
  type Finding,
  type RuleLevel,
} from "@kvadratura/rules";
import { Island } from "@kvadratura/ui";
import { ChevronRight } from "lucide-react";
import { useEditorUi } from "../../store/editor-ui-store";
import { useProjectStore } from "../../store/project-store";
import { FindingRow } from "./FindingRow";
import { selectionFor } from "./finding-target";

const levels: RuleLevel[] = ["error", "warning", "hint"];

type ChecksPanelProps = { project: Project; findings: Finding[] };

export function ChecksPanel({ project, findings }: ChecksPanelProps) {
  const run = useProjectStore((state) => state.run);
  const select = useEditorUi((state) => state.select);
  const focusOn = useEditorUi((state) => state.focusOn);
  const setView = useEditorUi((state) => state.setView);
  const { visible, hidden } = splitByVisibility(findings, project.dismissals);

  const show = (finding: Finding) => {
    const { view } = useEditorUi.getState();
    if (view === "walk" || view === "fly") setView("3d");
    select(selectionFor(activePlan(project), finding.entityIds));
    focusOn(finding.at);
  };

  const restore = (finding: Finding) =>
    run(
      project.dismissals.rules.includes(finding.ruleId)
        ? unmuteRule(finding.ruleId)
        : restoreFinding(finding.key),
    );

  return (
    <Island
      id="checks-panel"
      aria-label={t("checks.list")}
      role="region"
      className="flex max-h-[calc(100dvh-88px)] w-[360px] animate-rise-in flex-col overflow-hidden"
    >
      <div className="flex flex-col gap-4 overflow-y-auto p-3">
        {visible.length === 0 && (
          <p className="px-2 py-1 text-control text-ink-muted">
            {t("checks.allClear")}
          </p>
        )}
        {levels.map((level) => {
          const group = visible.filter((finding) => finding.level === level);
          if (group.length === 0) return null;
          return (
            <section key={level} className="flex flex-col gap-1">
              <h3 className="px-2 text-xs font-medium text-ink-muted">
                {t(`checks.${level}` as MessageKey)}
                <span className="ml-1.5 tabular-nums">{group.length}</span>
              </h3>
              <ul className="flex flex-col">
                {group.map((finding) => (
                  <FindingRow
                    key={finding.key}
                    finding={finding}
                    onShow={() => show(finding)}
                    onHide={
                      level === "error"
                        ? undefined
                        : () => run(dismissFinding(finding.key))
                    }
                  />
                ))}
              </ul>
            </section>
          );
        })}
        {hidden.length > 0 && (
          <details className="group flex flex-col gap-1">
            <summary className="flex cursor-pointer list-none items-center gap-1 rounded-sm px-2 text-xs font-medium text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">
              <ChevronRight
                aria-hidden="true"
                className="size-3.5 transition-transform duration-(--duration-fast) group-open:rotate-90"
              />
              {t("checks.hidden")}
              <span className="tabular-nums">{hidden.length}</span>
            </summary>
            <ul className="mt-1 flex flex-col">
              {hidden.map((finding) => (
                <FindingRow
                  key={finding.key}
                  finding={finding}
                  onShow={() => show(finding)}
                  onRestore={() => restore(finding)}
                />
              ))}
            </ul>
          </details>
        )}
      </div>
      <p className="border-t border-line px-5 py-3 text-[11px] leading-4 text-ink-muted">
        {t("checks.disclaimer")}
      </p>
    </Island>
  );
}
