import { t } from "@kvadratura/i18n";
import { canRedo, canUndo } from "@kvadratura/model";
import { IconButton, Island } from "@kvadratura/ui";
import { Maximize, Minus, Plus, Redo2, Ruler, Undo2 } from "lucide-react";
import { useEditorUi } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";

const ZOOM_100 = 0.1;

const isMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />;
}

export function ViewControls() {
  const history = useProjectStore((state) => state.history);
  const undo = useProjectStore((state) => state.undo);
  const redo = useProjectStore((state) => state.redo);
  const view = useEditorUi((state) => state.view);
  const scale = useEditorUi((state) => state.viewport.scale);
  const zoomBy = useEditorUi((state) => state.zoomBy);
  const requestFit = useEditorUi((state) => state.requestFit);
  const showDimensions = useEditorUi((state) => state.showDimensions);
  const toggleDimensions = useEditorUi((state) => state.toggleDimensions);
  const mod = isMac() ? "⌘" : "Ctrl+";
  const percent = Math.round((scale / ZOOM_100) * 100);
  const icon = "size-4";

  return (
    <Island
      role="toolbar"
      aria-label={t("editor.viewControls")}
      className="flex h-11 items-center gap-0.5 px-1.5"
    >
      <IconButton
        size="sm"
        label={t("editor.undo")}
        shortcut={`${mod}Z`}
        tooltipSide="top"
        icon={<Undo2 className={icon} />}
        onClick={undo}
        disabled={!history || !canUndo(history)}
      />
      <IconButton
        size="sm"
        label={t("editor.redo")}
        shortcut={`${mod}⇧Z`}
        tooltipSide="top"
        icon={<Redo2 className={icon} />}
        onClick={redo}
        disabled={!history || !canRedo(history)}
      />
      {view === "plan" && (
        <>
          <Divider />
          <IconButton
            size="sm"
            label={t("editor.zoomOut")}
            shortcut="−"
            tooltipSide="top"
            icon={<Minus className={icon} />}
            onClick={() => zoomBy(0.8)}
          />
          <output
            aria-label={t("editor.zoomLevel", { value: percent })}
            className="w-12 text-center text-control text-ink-muted tabular-nums"
          >
            {percent}%
          </output>
          <IconButton
            size="sm"
            label={t("editor.zoomIn")}
            shortcut="+"
            tooltipSide="top"
            icon={<Plus className={icon} />}
            onClick={() => zoomBy(1.25)}
          />
          <IconButton
            size="sm"
            label={t("editor.zoomFit")}
            shortcut="⇧1"
            tooltipSide="top"
            icon={<Maximize className={icon} />}
            onClick={requestFit}
          />
          <Divider />
          <IconButton
            size="sm"
            label={t("editor.dimensions")}
            shortcut="D"
            tooltipSide="top"
            selected={showDimensions}
            icon={<Ruler className={icon} />}
            onClick={toggleDimensions}
          />
        </>
      )}
    </Island>
  );
}
