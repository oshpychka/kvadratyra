import {
  containsPoint,
  projectOnSegment,
  type Vec,
} from "@kvadratura/geometry";
import { roomShapes, type Plan, type Wall } from "@kvadratura/model";
import type { Viewport } from "../store/editor-ui-store";

export type WallSegment = { wall: Wall; start: Vec; end: Vec };

export const wallSegments = (plan: Plan): WallSegment[] =>
  Object.values(plan.walls).flatMap((wall) => {
    const start = plan.nodes[wall.startNodeId];
    const end = plan.nodes[wall.endNodeId];
    return start && end ? [{ wall, start, end }] : [];
  });

export const toScreen = (viewport: Viewport, point: Vec): Vec => ({
  x: point.x * viewport.scale + viewport.x,
  y: point.y * viewport.scale + viewport.y,
});

export const toWorld = (viewport: Viewport, point: Vec): Vec => ({
  x: (point.x - viewport.x) / viewport.scale,
  y: (point.y - viewport.y) / viewport.scale,
});

export const zoomAt = (
  viewport: Viewport,
  anchor: Vec,
  scale: number,
): Viewport => {
  const ratio = scale / viewport.scale;
  return {
    scale,
    x: anchor.x - (anchor.x - viewport.x) * ratio,
    y: anchor.y - (anchor.y - viewport.y) * ratio,
  };
};

export const planCentroid = (plan: Plan): Vec => {
  const nodes = Object.values(plan.nodes);
  if (nodes.length === 0) return { x: 0, y: 0 };
  const sum = nodes.reduce(
    (total, node) => ({ x: total.x + node.x, y: total.y + node.y }),
    { x: 0, y: 0 },
  );
  return { x: sum.x / nodes.length, y: sum.y / nodes.length };
};

type Frame = { left: number; top: number; right: number; bottom: number };

export const fitViewport = (
  plan: Plan,
  width: number,
  height: number,
  frame: Frame,
): Viewport => {
  const nodes = Object.values(plan.nodes);
  const innerWidth = Math.max(1, width - frame.left - frame.right);
  const innerHeight = Math.max(1, height - frame.top - frame.bottom);
  if (nodes.length === 0)
    return {
      scale: 0.1,
      x: frame.left + innerWidth / 2,
      y: frame.top + innerHeight / 2,
    };
  const xs = nodes.map((node) => node.x);
  const ys = nodes.map((node) => node.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = Math.min(
    0.25,
    innerWidth / Math.max(maxX - minX, 1000),
    innerHeight / Math.max(maxY - minY, 1000),
  );
  return {
    scale,
    x: frame.left + innerWidth / 2 - ((minX + maxX) / 2) * scale,
    y: frame.top + innerHeight / 2 - ((minY + maxY) / 2) * scale,
  };
};

export const hitNode = (plan: Plan, point: Vec, reach: number) => {
  let best: { id: string; gap: number } | null = null;
  for (const node of Object.values(plan.nodes)) {
    const gap = Math.hypot(node.x - point.x, node.y - point.y);
    if (gap <= reach && (!best || gap < best.gap)) best = { id: node.id, gap };
  }
  return best?.id ?? null;
};

export const hitWall = (plan: Plan, point: Vec, reach: number) => {
  let best: { id: string; gap: number } | null = null;
  for (const { wall, start, end } of wallSegments(plan)) {
    const gap = projectOnSegment(point, start, end).distance;
    if (gap <= Math.max(reach, wall.thickness / 2) && (!best || gap < best.gap))
      best = { id: wall.id, gap };
  }
  return best?.id ?? null;
};

export const hitRoom = (plan: Plan, point: Vec) =>
  roomShapes(plan).find((shape) => containsPoint(shape.floor, point))?.room
    .id ?? null;
