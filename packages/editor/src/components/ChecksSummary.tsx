import { t, tCount } from "@kvadratura/i18n";
import type { Project } from "@kvadratura/model";
import {
  countByLevel,
  splitByVisibility,
  type Finding,
} from "@kvadratura/rules";
import { cx, Island } from "@kvadratura/ui";
import { ChevronDown, CircleCheck } from "lucide-react";
import { useEffect, useRef } from "react";
import { useEditorUi } from "../store/editor-ui-store";
import { ChecksPanel } from "./checks/ChecksPanel";

type ChecksSummaryProps = {
  project: Project;
  findings: Finding[];
};

const dots = {
  error: "bg-error",
  warning: "bg-warning",
  hint: "bg-hint",
} as const;

export function ChecksSummary({ project, findings }: ChecksSummaryProps) {
  const open = useEditorUi((state) => state.checksOpen);
  const setOpen = useEditorUi((state) => state.setChecksOpen);
  const root = useRef<HTMLDivElement>(null);
  const counts = countByLevel(
    splitByVisibility(findings, project.dismissals).visible,
  );
  const entries = (
    [
      ["error", tCount("plural.errors", counts.error), counts.error],
      ["warning", tCount("plural.warnings", counts.warning), counts.warning],
      ["hint", tCount("plural.hints", counts.hint), counts.hint],
    ] as const
  ).filter(([, , count]) => count > 0);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  return (
    <div ref={root} className="relative">
      <Island className="p-1">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="checks-panel"
          onClick={() => setOpen(!open)}
          className={cx(
            "flex h-9 items-center gap-3 rounded-sm px-2.5 transition-colors duration-(--duration-fast) hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent",
            open && "bg-surface",
          )}
        >
          <span className="text-control font-semibold">
            {t("checks.title")}
          </span>
          <span aria-hidden="true" className="h-5 w-px bg-line" />
          {entries.length === 0 ? (
            <span className="flex items-center gap-1.5 text-control text-ink-muted">
              <CircleCheck aria-hidden="true" className="size-4 text-success" />
              {t("checks.empty")}
            </span>
          ) : (
            <span className="flex items-center gap-3">
              {entries.map(([level, text]) => (
                <span
                  key={level}
                  className="flex items-center gap-1.5 text-control"
                >
                  <span
                    aria-hidden="true"
                    className={cx("size-2 rounded-full", dots[level])}
                  />
                  <span className="text-ink-muted tabular-nums">{text}</span>
                </span>
              ))}
            </span>
          )}
          <ChevronDown
            aria-hidden="true"
            className={cx(
              "size-4 text-ink-muted transition-transform duration-(--duration-fast)",
              open && "rotate-180",
            )}
          />
        </button>
      </Island>
      {open && (
        <div className="absolute top-full right-0 z-20 mt-2">
          <ChecksPanel project={project} findings={findings} />
        </div>
      )}
    </div>
  );
}
