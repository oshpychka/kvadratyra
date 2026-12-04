import { t } from "@kvadratura/i18n";
import { activePlan, canRedo, canUndo } from "@kvadratura/model";
import { IconButton, Spinner } from "@kvadratura/ui";
import { Redo2, Undo2 } from "lucide-react";
import { useState } from "react";
import { useAutosave } from "../hooks/useAutosave";
import { useBootProject } from "../hooks/useBootProject";
import { useHistoryShortcuts } from "../hooks/useHistoryShortcuts";
import { useRulesWorker } from "../hooks/useRulesWorker";
import type { FrameStats } from "../scene/StatsProbe";
import { StandScene } from "../scene/StandScene";
import { selectProject, useProjectStore } from "../store/project-store";
import { BlockedNotice } from "./BlockedNotice";
import { CeilingHeightField } from "./CeilingHeightField";
import { ChecksSummary } from "./ChecksSummary";
import { DevStatsPanel } from "./DevStatsPanel";
import { SaveIndicator } from "./SaveIndicator";

export function Editor({ showDevTools }: { showDevTools: boolean }) {
  const history = useProjectStore((state) => state.history);
  const project = useProjectStore(selectProject);
  const findings = useProjectStore((state) => state.findings);
  const undo = useProjectStore((state) => state.undo);
  const redo = useProjectStore((state) => state.redo);
  const [stats, setStats] = useState<FrameStats | null>(null);
  const [continuous, setContinuous] = useState(false);
  const { status, online } = useAutosave(project);

  useBootProject();
  useRulesWorker(project);
  useHistoryShortcuts();

  if (!history || !project) {
    return (
      <div
        role="status"
        className="flex h-dvh items-center justify-center gap-3 bg-surface text-ink-muted"
      >
        <Spinner />
        {t("editor.loading")}
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col bg-surface">
      <header
        aria-label={t("editor.toolbar")}
        className="flex flex-wrap items-center gap-2 border-b border-line bg-canvas px-4 py-2"
      >
        <h1 className="mr-2 truncate text-base font-semibold">
          {project.name}
        </h1>
        <SaveIndicator status={status} online={online} />
        <IconButton
          label={t("editor.undo")}
          icon={<Undo2 className="size-5" />}
          onClick={undo}
          disabled={!canUndo(history)}
        />
        <IconButton
          label={t("editor.redo")}
          icon={<Redo2 className="size-5" />}
          onClick={redo}
          disabled={!canRedo(history)}
        />
        <div className="ml-auto">
          <ChecksSummary findings={findings} dismissals={project.dismissals} />
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <main id="main" className="relative min-h-80 flex-1">
          <StandScene
            plan={activePlan(project)}
            label={t("editor.view3d")}
            stats={showDevTools ? { continuous, onSample: setStats } : null}
          />
          {showDevTools && (
            <DevStatsPanel
              stats={stats}
              continuous={continuous}
              onContinuousChange={setContinuous}
            />
          )}
        </main>
        <aside
          aria-labelledby="editor-properties"
          className="flex w-full flex-col gap-4 border-t border-line bg-canvas p-4 md:w-80 md:border-t-0 md:border-l"
        >
          <h2 id="editor-properties" className="text-base font-semibold">
            {t("editor.properties")}
          </h2>
          <CeilingHeightField heightMm={project.settings.ceilingHeight} />
        </aside>
      </div>
      <BlockedNotice />
    </div>
  );
}
