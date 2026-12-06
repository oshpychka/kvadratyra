import { t } from "@kvadratura/i18n";
import { buttonStyles, cx, Island, Spinner } from "@kvadratura/ui";
import { MonitorSmartphone } from "lucide-react";
import { useState } from "react";
import { useAutosave } from "../hooks/useAutosave";
import { useBootProject } from "../hooks/useBootProject";
import { useEditorShortcuts } from "../hooks/useEditorShortcuts";
import { useHistoryShortcuts } from "../hooks/useHistoryShortcuts";
import { useTabGuard } from "../hooks/useTabGuard";
import { useRulesWorker } from "../hooks/useRulesWorker";
import { PlanCanvas } from "../plan2d/PlanCanvas";
import { CatalogDragPreview } from "./catalog/CatalogDragPreview";
import { PlanGroupBar } from "../plan2d/PlanGroupBar";
import { PlanSelectionBar } from "../plan2d/PlanSelectionBar";
import type { FrameStats } from "../scene/StatsProbe";
import { ApartmentScene } from "../scene/ApartmentScene";
import { SceneSelectionBar } from "../scene/SceneSelectionBar";
import { WalkOverlay } from "../walk/WalkOverlay";
import { FlythroughOverlay } from "../flythrough/FlythroughOverlay";
import { FlythroughPanel } from "../flythrough/FlythroughPanel";
import { useFlythrough } from "../flythrough/flythrough-store";
import { useEditorUi } from "../store/editor-ui-store";
import { selectProject, useProjectStore } from "../store/project-store";
import { BlockedNotice } from "./BlockedNotice";
import { CatalogPanel } from "./catalog/CatalogPanel";
import { ChecksSummary } from "./ChecksSummary";
import { Compass } from "./Compass";
import { DeleteWallDialog } from "./DeleteWallDialog";
import { DevStatsPanel } from "./DevStatsPanel";
import { EditorNotices } from "./EditorNotices";
import { ProjectIsland } from "./ProjectIsland";
import { PropertiesPanel } from "./PropertiesPanel";
import { ShortcutsDialog } from "./ShortcutsDialog";
import { TabNotice } from "./TabNotice";
import { ToolRail } from "./ToolRail";
import { Tour } from "./Tour";
import { ViewControls } from "./ViewControls";
import { ViewSwitch } from "./ViewSwitch";

export function Editor({ showDevTools }: { showDevTools: boolean }) {
  const project = useProjectStore(selectProject);
  const findings = useProjectStore((state) => state.findings);
  const view = useEditorUi((state) => state.view);
  const catalogOpen = useEditorUi((state) => state.catalogOpen);
  const flythrough = useFlythrough((state) =>
    state.status !== "idle" ? "running" : state.open ? "open" : "closed",
  );
  const flythroughOpen = flythrough === "open" && view !== "plan";
  const editing = (view === "plan" || view === "3d") && !flythroughOpen;
  const [stats, setStats] = useState<FrameStats | null>(null);
  const [continuous, setContinuous] = useState(false);
  const { status, online, save } = useAutosave(project);
  const tabs = useTabGuard(project?.id ?? null, save);

  useBootProject();
  useRulesWorker(project);
  useHistoryShortcuts();
  useEditorShortcuts();

  if (!project) {
    return (
      <div
        role="status"
        className="flex h-dvh items-center justify-center gap-3 bg-paper text-control text-ink-muted"
      >
        <Spinner />
        {t("editor.loading")}
      </div>
    );
  }

  return (
    <div className="relative h-dvh overflow-hidden bg-paper text-ink">
      <main id="main" className="absolute inset-0">
        {view === "plan" ? (
          <>
            <PlanCanvas project={project} />
            <PlanSelectionBar project={project} />
            <PlanGroupBar project={project} />
          </>
        ) : (
          <>
            <ApartmentScene
              project={project}
              label={t("editor.view3d")}
              stats={showDevTools ? { continuous, onSample: setStats } : null}
            />
            {view === "3d" ? (
              <SceneSelectionBar project={project} />
            ) : (
              <WalkOverlay mode={view} />
            )}
          </>
        )}
      </main>

      <div
        className={cx(
          "pointer-events-none absolute inset-0 hidden p-3 [&>*]:pointer-events-auto",
          flythrough !== "running" && "md:block",
        )}
      >
        <header
          aria-label={t("editor.toolbar")}
          className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-3 [&>*]:pointer-events-auto"
        >
          <ProjectIsland project={project} status={status} online={online} />
          <ViewSwitch />
          <ChecksSummary project={project} findings={findings} />
        </header>
        {editing && (
          <>
            <nav className="absolute top-1/2 left-3 -translate-y-1/2">
              <ToolRail />
            </nav>
            {catalogOpen && (
              <div className="absolute top-17 bottom-17 left-[76px] flex flex-col">
                <CatalogPanel />
              </div>
            )}
            <div className="absolute top-17 right-3 bottom-17 flex flex-col">
              <PropertiesPanel project={project} />
            </div>
          </>
        )}
        <div className="absolute bottom-3 left-3">
          <ViewControls />
        </div>
        {flythroughOpen && (
          <div className="absolute bottom-17 left-3">
            <FlythroughPanel project={project} />
          </div>
        )}
        <div className="absolute bottom-17 left-1/2 -translate-x-1/2">
          <Tour />
        </div>
        {view === "plan" && (
          <div className="absolute right-3 bottom-3">
            <Compass northAngle={project.settings.northAngle} />
          </div>
        )}
        {showDevTools && view !== "plan" && (
          <div className="absolute right-3 bottom-3">
            <DevStatsPanel
              stats={stats}
              continuous={continuous}
              onContinuousChange={setContinuous}
            />
          </div>
        )}
      </div>

      <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 md:hidden">
        <Island className="flex flex-col items-center gap-3 p-6 text-center">
          <MonitorSmartphone
            aria-hidden="true"
            className="size-6 text-accent"
          />
          <h1 className="text-base font-semibold">{project.name}</h1>
          <p className="text-sm text-ink-muted">{t("editor.desktopOnly")}</p>
          <a href="/demo" className={buttonStyles("primary")}>
            {t("demo.open")}
          </a>
        </Island>
      </div>

      {view !== "plan" && <FlythroughOverlay />}
      <EditorNotices project={project} status={status} />
      <TabNotice state={tabs.state} onTakeOver={tabs.takeOver} />
      <DeleteWallDialog />
      <ShortcutsDialog />
      <CatalogDragPreview />
      <BlockedNotice />
    </div>
  );
}
