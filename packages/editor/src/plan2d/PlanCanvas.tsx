import { t } from "@kvadratura/i18n";
import { activePlan, openingFrame, type Project } from "@kvadratura/model";
import { cx } from "@kvadratura/ui";
import { useEffect, useRef, type PointerEvent } from "react";
import { isOver, registerDropTarget } from "../components/catalog/catalog-drag";
import { useEditorUi } from "../store/editor-ui-store";
import { NodeHandles } from "./NodeHandles";
import { OpeningDimensions } from "./OpeningDimensions";
import { OpeningSymbol } from "./OpeningSymbol";
import { PlanFinishes } from "./PlanFinishes";
import { PlanInterior } from "./PlanInterior";
import { hitOpening } from "./opening-placement";
import { PlanOpenings } from "./PlanOpenings";
import { useOpeningTool } from "./useOpeningTool";
import { PlanDimensions } from "./PlanDimensions";
import { PlanGrid } from "./PlanGrid";
import { PlanRooms } from "./PlanRooms";
import { PlanWalls } from "./PlanWalls";
import { hitNode, toWorld } from "./plan-view";
import { highlighted } from "./marquee";
import { MarqueeBox } from "./MarqueeBox";
import { useGroupSelect } from "./useGroupSelect";
import { useItemDrag } from "./useItemDrag";
import { usePlacement } from "./usePlacement";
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
  const openingKind = tool === "door" || tool === "window" ? tool : null;
  const openingTool = useOpeningTool(project, openingKind);
  const itemDrag = useItemDrag(project);
  const placement = usePlacement(project);
  const selection = useEditorUi((state) => state.selection);
  const group = useEditorUi((state) => state.group);
  const groupSelect = useGroupSelect(project);
  const lit = tool === "select" ? highlighted(plan, selection, group) : null;

  const selectedOpeningEntity =
    tool === "select" && selectTool.selectedOpeningId
      ? plan.openings[selectTool.selectedOpeningId]
      : undefined;
  const selectedOpening = selectedOpeningEntity
    ? openingFrame(plan, selectedOpeningEntity)
    : null;

  const worldOf = (event: { clientX: number; clientY: number }) => {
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
    if (openingKind) {
      openingTool.click(worldOf(event), viewport.scale);
      return;
    }
    const point = worldOf(event);
    if (placement.active) {
      placement.click(point);
      return;
    }
    if (event.shiftKey && groupSelect.toggle(point, viewport.scale)) return;
    if (groupSelect.grab(point, viewport.scale)) return;
    const onHandle =
      hitNode(plan, point, 8 / viewport.scale) ||
      hitOpening(plan, point, 6 / viewport.scale);
    if (!onHandle && itemDrag.down(point, viewport.scale)) return;
    if (selectTool.down(point, viewport.scale)) return;
    event.preventDefault();
    groupSelect.startBox(point, event.shiftKey);
  };

  const drop = placement.drop;
  useEffect(
    () =>
      registerDropTarget((target, clientX, clientY) => {
        const svg = svgRef.current;
        if (!svg || !isOver(svg, clientX, clientY)) return false;
        const rect = svg.getBoundingClientRect();
        return drop(
          target,
          toWorld(viewport, {
            x: clientX - rect.left,
            y: clientY - rect.top,
          }),
        );
      }),
    [drop, viewport],
  );

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (panZoom.movePan(event)) return;
    const point = worldOf(event);
    if (tool === "wall") wallTool.move(point, viewport.scale, event.shiftKey);
    else if (openingKind) openingTool.move(point, viewport.scale);
    else if (placement.active) placement.move(point);
    else if (groupSelect.move(point, viewport.scale)) return;
    else if (!itemDrag.move(point, viewport.scale))
      selectTool.move(point, viewport.scale, event.shiftKey);
  };

  const onPointerUp = (event: PointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    const pan = panZoom.endPan();
    if (pan) {
      if (pan.button === 2 && !pan.moved && tool === "wall") wallTool.finish();
      return;
    }
    if (groupSelect.up(viewport.scale)) return;
    if (itemDrag.up()) return;
    selectTool.up();
  };

  const cursor = cursorClass([
    [panZoom.isPanning, "cursor-grabbing"],
    [panZoom.spaceHeld, "cursor-grab"],
    [tool === "wall", "cursor-crosshair"],
    [Boolean(openingKind) && openingTool.blocked, "cursor-not-allowed"],
    [Boolean(openingKind), "cursor-copy"],
    [placement.active, "cursor-copy"],
    [Boolean(itemDrag.hovered), "cursor-move"],
    [Boolean(selectTool.hoveredOpening), "cursor-ew-resize"],
    [Boolean(selectTool.hoveredNode), "cursor-move"],
    [Boolean(selectTool.hovered), "cursor-pointer"],
    [Boolean(selectTool.hoveredRoom), "cursor-pointer"],
  ]);

  return (
    <svg
      ref={svgRef}
      role="application"
      data-catalog-drop=""
      aria-label={t("plan.label")}
      aria-roledescription={t("plan.roleDescription")}
      className={cx("absolute inset-0 size-full touch-none bg-paper", cursor)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={() => {
        openingTool.leave();
        placement.leave();
      }}
      onPointerCancel={() => {
        panZoom.endPan();
        itemDrag.abort();
        selectTool.abort();
        groupSelect.abort();
      }}
      onDoubleClick={() => {
        if (tool === "wall") wallTool.finish();
        else placement.finish();
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <PlanGrid viewport={viewport} width={size.width} height={size.height} />
      <PlanRooms
        plan={plan}
        viewport={viewport}
        selectedId={tool === "select" ? selectTool.selectedRoomId : null}
        hoveredId={tool === "select" ? selectTool.hoveredRoom : null}
      />
      <PlanFinishes plan={plan} viewport={viewport} />
      <PlanWalls
        plan={plan}
        viewport={viewport}
        selectedIds={lit?.wallIds ?? []}
        hoveredId={tool === "select" ? selectTool.hovered : null}
      />
      <PlanOpenings
        plan={plan}
        viewport={viewport}
        selectedIds={lit?.openingIds ?? []}
        hoveredId={tool === "select" ? selectTool.hoveredOpening : null}
      />
      <PlanInterior
        plan={plan}
        viewport={viewport}
        selectedItemIds={lit?.itemIds ?? []}
        selectedLightIds={lit?.lightIds ?? []}
        measuredId={
          tool === "select" && selection?.kind === "item" ? selection.id : null
        }
        hoveredItemId={tool === "select" ? itemDrag.hovered : null}
        ghost={placement.ghost}
      />
      {openingTool.ghost && (
        <OpeningSymbol
          frame={openingTool.ghost}
          viewport={viewport}
          tone={openingTool.blocked ? "blocked" : "ghost"}
        />
      )}
      {showDimensions && <PlanDimensions plan={plan} viewport={viewport} />}
      {selectedOpening && (
        <OpeningDimensions
          frame={selectedOpening}
          plan={plan}
          viewport={viewport}
        />
      )}
      {openingTool.ghost && (
        <OpeningDimensions
          frame={openingTool.ghost}
          plan={plan}
          viewport={viewport}
        />
      )}
      {tool === "select" && (
        <NodeHandles
          plan={plan}
          viewport={viewport}
          nodeIds={selectTool.handleNodeIds}
          snap={selectTool.snap}
        />
      )}
      {groupSelect.box && (
        <MarqueeBox
          from={groupSelect.box.from}
          to={groupSelect.box.to}
          viewport={viewport}
        />
      )}
      {tool === "wall" && (
        <WallDraftLayer draft={wallTool.draft} viewport={viewport} />
      )}
    </svg>
  );
}
