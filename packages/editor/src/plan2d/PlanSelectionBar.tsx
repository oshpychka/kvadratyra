import { activePlan, itemFootprint, type Project } from "@kvadratura/model";
import { useEditorUi, type Viewport } from "../store/editor-ui-store";
import { SelectionBar } from "../components/selection/SelectionBar";
import { toScreen } from "./plan-view";

const GAP_PX = 14;
const BAR_PX = 40;
const TOP_SAFE_PX = 72;
const LIGHT_PX = 12;

const screenBox = (
  project: Project,
  viewport: Viewport,
  kind: "item" | "light",
  id: string,
) => {
  const plan = activePlan(project);
  const points =
    kind === "item"
      ? plan.items[id] && itemFootprint(plan.items[id])
      : plan.lights[id] && [plan.lights[id].position];
  if (!points) return null;
  const screen = points.map((point) => toScreen(viewport, point));
  const pad = kind === "light" ? LIGHT_PX : 0;
  const xs = screen.map((point) => point.x);
  const ys = screen.map((point) => point.y);
  return {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    top: Math.min(...ys) - pad,
    bottom: Math.max(...ys) + pad,
  };
};

export function PlanSelectionBar({ project }: { project: Project }) {
  const selection = useEditorUi((state) => state.selection);
  const tool = useEditorUi((state) => state.tool);
  const placing = useEditorUi((state) => state.placing);
  const moving = useEditorUi((state) => state.moving);
  const viewport = useEditorUi((state) => state.viewport);
  if (tool !== "select" || placing || moving) return null;
  if (selection?.kind !== "item" && selection?.kind !== "light") return null;
  const box = screenBox(project, viewport, selection.kind, selection.id);
  if (!box) return null;
  const above = box.top - GAP_PX - BAR_PX >= TOP_SAFE_PX;
  const top = above ? box.top - GAP_PX - BAR_PX : box.bottom + GAP_PX;

  return (
    <div
      className="absolute z-10 -translate-x-1/2"
      style={{ left: box.x, top }}
    >
      <div className="animate-rise-in">
        <SelectionBar
          project={project}
          selection={{ kind: selection.kind, id: selection.id }}
        />
      </div>
    </div>
  );
}
