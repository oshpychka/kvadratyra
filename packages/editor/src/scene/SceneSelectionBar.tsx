import type { Project } from "@kvadratura/model";
import { SelectionBar } from "../components/selection/SelectionBar";
import { useEditorUi } from "../store/editor-ui-store";

const TOP_SAFE_PX = 72;

export function SceneSelectionBar({ project }: { project: Project }) {
  const selection = useEditorUi((state) => state.selection);
  const anchor = useEditorUi((state) => state.sceneAnchor);
  const placing = useEditorUi((state) => state.placing);
  if (placing || !anchor) return null;
  if (selection?.kind !== "item" && selection?.kind !== "light") return null;

  return (
    <div
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full"
      style={{ left: anchor.x, top: Math.max(TOP_SAFE_PX + 40, anchor.y) }}
    >
      <div className="pointer-events-auto animate-rise-in">
        <SelectionBar
          project={project}
          selection={{ kind: selection.kind, id: selection.id }}
        />
      </div>
    </div>
  );
}
