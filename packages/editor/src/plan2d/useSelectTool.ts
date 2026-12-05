import { add, distance, sub, type Vec } from "@kvadratura/geometry";
import {
  activePlan,
  moveNodes,
  updateOpening,
  type Project,
} from "@kvadratura/model";
import { useCallback, useRef, useState } from "react";
import { useEditorUi } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";
import { hitOpening, placeOnWall } from "./opening-placement";
import { hitNode, hitRoom, hitWall } from "./plan-view";
import { snapPoint, type SnapResult } from "./snap-point";

type Drag =
  | { kind: "node"; nodeId: string; moved: boolean }
  | { kind: "opening"; id: string; grab: Vec; moved: boolean }
  | {
      kind: "wall";
      grab: Vec;
      nodes: { nodeId: string; from: Vec }[];
      moved: boolean;
    };

const HANDLE_PX = 8;
const WALL_PX = 6;
const DRAG_START_PX = 3;
const GRID = 10;

const toGrid = (point: Vec): Vec => ({
  x: Math.round(point.x / GRID) * GRID,
  y: Math.round(point.y / GRID) * GRID,
});

export const useSelectTool = (project: Project) => {
  const plan = activePlan(project);
  const selection = useEditorUi((state) => state.selection);
  const select = useEditorUi((state) => state.select);
  const run = useProjectStore((state) => state.run);
  const begin = useProjectStore((state) => state.beginTransaction);
  const commit = useProjectStore((state) => state.commitTransaction);
  const cancel = useProjectStore((state) => state.cancelTransaction);
  const drag = useRef<Drag | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [hoveredRoom, setHoveredRoom] = useState<string | null>(null);
  const [hoveredOpening, setHoveredOpening] = useState<string | null>(null);
  const [snap, setSnap] = useState<SnapResult | null>(null);

  const down = useCallback(
    (point: Vec, scale: number) => {
      const nodeId = hitNode(plan, point, HANDLE_PX / scale);
      if (nodeId) {
        drag.current = { kind: "node", nodeId, moved: false };
        return true;
      }
      const openingId = hitOpening(plan, point, WALL_PX / scale);
      if (openingId) {
        select({ kind: "opening", id: openingId });
        drag.current = {
          kind: "opening",
          id: openingId,
          grab: point,
          moved: false,
        };
        return true;
      }
      const wallId = hitWall(plan, point, WALL_PX / scale);
      if (!wallId) {
        const roomId = hitRoom(plan, point);
        select(roomId ? { kind: "room", id: roomId } : null);
        return false;
      }
      select({ kind: "wall", id: wallId });
      const wall = plan.walls[wallId]!;
      drag.current = {
        kind: "wall",
        grab: point,
        moved: false,
        nodes: [wall.startNodeId, wall.endNodeId].map((nodeId) => ({
          nodeId,
          from: { ...plan.nodes[nodeId]! },
        })),
      };
      return true;
    },
    [plan, select],
  );

  const move = useCallback(
    (point: Vec, scale: number, freeHand: boolean) => {
      const current = drag.current;
      if (!current) {
        setHoveredNode(hitNode(plan, point, HANDLE_PX / scale));
        const openingId = hitOpening(plan, point, WALL_PX / scale);
        const wallId = openingId ? null : hitWall(plan, point, WALL_PX / scale);
        setHoveredOpening(openingId);
        setHovered(wallId);
        setHoveredRoom(openingId || wallId ? null : hitRoom(plan, point));
        return;
      }
      if (current.kind === "opening") {
        const opening = plan.openings[current.id];
        if (!opening) return;
        if (
          !current.moved &&
          distance(current.grab, point) * scale < DRAG_START_PX
        )
          return;
        if (!current.moved) begin();
        current.moved = true;
        const reach = (WALL_PX * 2) / scale;
        const elsewhere = placeOnWall(plan, point, opening.width, reach);
        const placement =
          elsewhere ??
          placeOnWall(plan, point, opening.width, reach, opening.wallId);
        if (placement)
          run(
            updateOpening(current.id, {
              wallId: placement.wallId,
              offset: placement.offset,
            }),
          );
        return;
      }
      if (current.kind === "node") {
        const node = plan.nodes[current.nodeId];
        if (!node) return;
        if (!current.moved && distance(node, point) * scale < DRAG_START_PX)
          return;
        if (!current.moved) begin();
        current.moved = true;
        const result = snapPoint({
          plan,
          cursor: point,
          origin: null,
          tolerance: 10 / scale,
          enabled: !freeHand,
          excludeNodeIds: new Set([current.nodeId]),
        });
        setSnap(result);
        run(moveNodes([{ nodeId: current.nodeId, to: result.point }]));
        return;
      }
      const delta = toGrid(sub(point, current.grab));
      if (
        !current.moved &&
        Math.hypot(delta.x, delta.y) * scale < DRAG_START_PX
      )
        return;
      if (!current.moved) begin();
      current.moved = true;
      run(
        moveNodes(
          current.nodes.map(({ nodeId, from }) => ({
            nodeId,
            to: add(from, delta),
          })),
        ),
      );
    },
    [plan, begin, run],
  );

  const up = useCallback(() => {
    const current = drag.current;
    drag.current = null;
    setSnap(null);
    if (!current?.moved) return;
    commit();
  }, [commit]);

  const abort = useCallback(() => {
    if (drag.current?.moved) cancel();
    drag.current = null;
    setSnap(null);
  }, [cancel]);

  const selectedWall =
    selection?.kind === "wall" ? plan.walls[selection.id] : undefined;
  const handleNodeIds = [
    hoveredNode,
    selectedWall?.startNodeId,
    selectedWall?.endNodeId,
  ].filter((id): id is string => Boolean(id));

  return {
    down,
    move,
    up,
    abort,
    snap,
    hovered,
    hoveredNode,
    hoveredRoom,
    hoveredOpening,
    handleNodeIds,
    selectedOpeningId: selection?.kind === "opening" ? selection.id : null,
    selectedRoomId: selection?.kind === "room" ? selection.id : null,
  };
};
