import { t } from "@kvadratura/i18n";
import { activePlan, type Project } from "@kvadratura/model";
import { cx } from "@kvadratura/ui";
import { useRef, type PointerEvent } from "react";
import { useEditorUi } from "../store/editor-ui-store";
import { NodeHandles } from "./NodeHandles";
import { PlanDimensions } from "./PlanDimensions";
import { PlanGrid } from "./PlanGrid";
import { PlanWalls } from "./PlanWalls";
import { toWorld } from "./plan-view";
import { useCanvasSize } from "./useCanvasSize";
import { usePanZoom } from "./usePanZoom";
import { useSelectTool } from "./useSelectTool";
import { useWallTool } from "./useWallTool";
import { WallDraftLayer } from "./WallDraftLayer";

const cursorClass = (rules: [boolean, string][]) =>
  rules.find(([matches]) => matches)?.[1] ?? "cursor-default";

export function PlanCanvas({ project }: { project: Project }) {
  const plan = activePlan(project);
  const svgRef = useRef<SVGSVGElement>(null);
  const size = useCanvasSize(svgRef);
  const tool = useEditorUi((state) => state.tool);
  const showDimensions = useEditorUi((state) => state.showDimensions);
  const viewport = useEditorUi((state) => state.viewport);
  const panZoom = usePanZoom(svgRef, plan, size);
  const wallTool = useWallTool(project, tool === "wall");
  const selectTool = useSelectTool(project);

  const worldOf = (event: PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect();
    return toWorld(viewport, {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
  };

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (panZoom.startPan(event)) return;
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (tool === "wall") {
      wallTool.click(worldOf(event), viewport.scale, event.shiftKey);
      return;
    }
    if (!selectTool.down(worldOf(event), viewport.scale))
      panZoom.startPan(event, true);
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (panZoom.movePan(event)) return;
    const point = worldOf(event);
    if (tool === "wall") wallTool.move(point, viewport.scale, event.shiftKey);
    else selectTool.move(point, viewport.scale, event.shiftKey);
  };

  const onPointerUp = (event: PointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    if (panZoom.endPan()) return;
    selectTool.up();
  };

  const cursor = cursorClass([
    [panZoom.isPanning, "cursor-grabbing"],
    [panZoom.spaceHeld, "cursor-grab"],
    [tool === "wall", "cursor-crosshair"],
    [Boolean(selectTool.hoveredNode), "cursor-move"],
    [Boolean(selectTool.hovered), "cursor-pointer"],
  ]);

  const handleNodeIds = [
    selectTool.hoveredNode,
    ...(selectTool.selectedId
      ? [
          plan.walls[selectTool.selectedId]?.startNodeId,
          plan.walls[selectTool.selectedId]?.endNodeId,
        ]
      : []),
  ].filter((id): id is string => Boolean(id));

  return (
    <svg
      ref={svgRef}
      role="application"
      aria-label={t("plan.label")}
      aria-roledescription={t("plan.roleDescription")}
      className={cx("absolute inset-0 size-full touch-none bg-paper", cursor)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        panZoom.endPan();
        selectTool.abort();
      }}
      onDoubleClick={() => tool === "wall" && wallTool.finish()}
      onContextMenu={(event) => {
        event.preventDefault();
        if (tool === "wall") wallTool.finish();
      }}
    >
      <PlanGrid viewport={viewport} width={size.width} height={size.height} />
      <PlanWalls
        plan={plan}
        viewport={viewport}
        selectedId={tool === "select" ? selectTool.selectedId : null}
        hoveredId={tool === "select" ? selectTool.hovered : null}
      />
      {showDimensions && <PlanDimensions plan={plan} viewport={viewport} />}
      {tool === "select" && (
        <NodeHandles
          plan={plan}
          viewport={viewport}
          nodeIds={handleNodeIds}
          snap={selectTool.snap}
        />
      )}
      {tool === "wall" && (
        <WallDraftLayer draft={wallTool.draft} viewport={viewport} />
      )}
    </svg>
  );
}
