import {
  distance,
  projectOnSegment,
  snapAngle,
  type Vec,
} from "@kvadratura/geometry";
import type { Plan } from "@kvadratura/model";

export type SnapTarget =
  | { kind: "node"; nodeId: string }
  | { kind: "wall"; wallId: string }
  | { kind: "angle" }
  | { kind: "free" };

export type Guide = { from: Vec; to: Vec };

export type SnapResult = { point: Vec; target: SnapTarget; guides: Guide[] };

type SnapInput = {
  plan: Plan;
  cursor: Vec;
  origin: Vec | null;
  tolerance: number;
  enabled: boolean;
  excludeNodeIds?: ReadonlySet<string>;
};

const GRID = 10;
const ANGLE_STEP = 45;
const ANGLE_TOLERANCE = 6;

const toGrid = (point: Vec): Vec => ({
  x: Math.round(point.x / GRID) * GRID,
  y: Math.round(point.y / GRID) * GRID,
});

const nearestNode = (
  plan: Plan,
  cursor: Vec,
  tolerance: number,
  exclude?: ReadonlySet<string>,
) => {
  let best: { id: string; point: Vec; gap: number } | null = null;
  for (const node of Object.values(plan.nodes)) {
    if (exclude?.has(node.id)) continue;
    const gap = distance(node, cursor);
    if (gap <= tolerance && (!best || gap < best.gap))
      best = { id: node.id, point: { x: node.x, y: node.y }, gap };
  }
  return best;
};

const nearestWall = (
  plan: Plan,
  cursor: Vec,
  tolerance: number,
  exclude?: ReadonlySet<string>,
) => {
  let best: { id: string; point: Vec; gap: number } | null = null;
  for (const wall of Object.values(plan.walls)) {
    if (exclude?.has(wall.startNodeId) || exclude?.has(wall.endNodeId))
      continue;
    const start = plan.nodes[wall.startNodeId];
    const end = plan.nodes[wall.endNodeId];
    if (!start || !end) continue;
    const projection = projectOnSegment(cursor, start, end);
    const reach = Math.max(tolerance, wall.thickness / 2);
    if (
      projection.distance <= reach &&
      (!best || projection.distance < best.gap)
    )
      best = {
        id: wall.id,
        point: {
          x: Math.round(projection.point.x),
          y: Math.round(projection.point.y),
        },
        gap: projection.distance,
      };
  }
  return best;
};

const alignToNodes = (
  plan: Plan,
  point: Vec,
  tolerance: number,
  exclude?: ReadonlySet<string>,
) => {
  let aligned = { ...point };
  const guides: Guide[] = [];
  let bestX = tolerance;
  let bestY = tolerance;
  let sourceX: Vec | null = null;
  let sourceY: Vec | null = null;
  for (const node of Object.values(plan.nodes)) {
    if (exclude?.has(node.id)) continue;
    const gapX = Math.abs(node.x - point.x);
    const gapY = Math.abs(node.y - point.y);
    if (gapX < bestX) {
      bestX = gapX;
      sourceX = node;
    }
    if (gapY < bestY) {
      bestY = gapY;
      sourceY = node;
    }
  }
  if (sourceX) aligned = { ...aligned, x: sourceX.x };
  if (sourceY) aligned = { ...aligned, y: sourceY.y };
  if (sourceX) guides.push({ from: sourceX, to: aligned });
  if (sourceY) guides.push({ from: sourceY, to: aligned });
  return { point: aligned, guides };
};

export const snapPoint = ({
  plan,
  cursor,
  origin,
  tolerance,
  enabled,
  excludeNodeIds,
}: SnapInput): SnapResult => {
  if (!enabled)
    return { point: toGrid(cursor), target: { kind: "free" }, guides: [] };

  const node = nearestNode(plan, cursor, tolerance, excludeNodeIds);
  if (node)
    return {
      point: node.point,
      target: { kind: "node", nodeId: node.id },
      guides: [],
    };

  if (origin) {
    const angled = snapAngle(origin, cursor, ANGLE_STEP, ANGLE_TOLERANCE);
    if (angled.snapped) {
      const point = toGrid(angled.point);
      const isAxis = point.x === origin.x || point.y === origin.y;
      const aligned = isAxis
        ? alignToNodes(plan, point, tolerance, excludeNodeIds)
        : { point, guides: [] };
      const keepsAxis =
        aligned.point.x === origin.x || aligned.point.y === origin.y;
      return {
        point: keepsAxis ? aligned.point : point,
        target: { kind: "angle" },
        guides: keepsAxis ? aligned.guides : [],
      };
    }
  }

  const wall = nearestWall(plan, cursor, tolerance, excludeNodeIds);
  if (wall)
    return {
      point: wall.point,
      target: { kind: "wall", wallId: wall.id },
      guides: [],
    };

  const aligned = alignToNodes(plan, toGrid(cursor), tolerance, excludeNodeIds);
  return {
    point: aligned.point,
    target: { kind: "free" },
    guides: aligned.guides,
  };
};
