import {
  add,
  containsPoint,
  lerp,
  normalize,
  perpendicular,
  scale,
  sub,
} from "@kvadratura/geometry";
import type { RoomShape } from "./rooms";
import type { Plan } from "./schema/project";
import type { Wall } from "./schema/structure";

export type WallSide = "left" | "right";

export const finishKey = (side: WallSide) =>
  side === "left" ? "finishLeft" : "finishRight";

export const sidePoint = (plan: Plan, wall: Wall, side: WallSide) => {
  const start = plan.nodes[wall.startNodeId];
  const end = plan.nodes[wall.endNodeId];
  if (!start || !end) return null;
  const normal = perpendicular(normalize(sub(end, start)));
  const reach = wall.thickness / 2 + 20;
  return add(
    lerp(start, end, 0.5),
    scale(normal, side === "left" ? reach : -reach),
  );
};

export const sideFacing = (
  plan: Plan,
  wall: Wall,
  shape: RoomShape,
): WallSide | null => {
  for (const side of ["left", "right"] as const) {
    const point = sidePoint(plan, wall, side);
    if (point && containsPoint(shape.floor, point)) return side;
  }
  return null;
};

export const roomOnSide = (
  plan: Plan,
  wall: Wall,
  side: WallSide,
  shapes: readonly RoomShape[],
) => {
  const point = sidePoint(plan, wall, side);
  return point
    ? (shapes.find((shape) => containsPoint(shape.floor, point)) ?? null)
    : null;
};
