import {
  add,
  normalize,
  perpendicular,
  scale,
  sub,
  type Vec,
} from "@kvadratura/geometry";
import type { Item } from "./schema/interior";
import type { Plan } from "./schema/project";
import type { Wall } from "./schema/structure";

export type ItemAxes = { right: Vec; front: Vec };

export const itemAxes = (rotation: number): ItemAxes => {
  const radians = (rotation * Math.PI) / 180;
  return {
    right: { x: Math.cos(radians), y: Math.sin(radians) },
    front: { x: -Math.sin(radians), y: Math.cos(radians) },
  };
};

export const rotationFacing = (front: Vec) => {
  const degrees = (Math.atan2(-front.x, front.y) * 180) / Math.PI;
  return ((Math.round(degrees) % 360) + 360) % 360;
};

export const rectangleAround = (
  center: Vec,
  width: number,
  depth: number,
  rotation: number,
): Vec[] => {
  const { right, front } = itemAxes(rotation);
  const halfRight = scale(right, width / 2);
  const halfFront = scale(front, depth / 2);
  return [
    sub(sub(center, halfRight), halfFront),
    sub(add(center, halfRight), halfFront),
    add(add(center, halfRight), halfFront),
    add(sub(center, halfRight), halfFront),
  ];
};

export const itemFootprint = (
  item: Pick<Item, "position" | "size" | "rotation">,
) =>
  rectangleAround(
    item.position,
    item.size.width,
    item.size.depth,
    item.rotation,
  );

export const wallOutline = (plan: Plan, wall: Wall): Vec[] | null => {
  const start = plan.nodes[wall.startNodeId];
  const end = plan.nodes[wall.endNodeId];
  if (!start || !end) return null;
  const side = scale(
    perpendicular(normalize(sub(end, start))),
    wall.thickness / 2,
  );
  return [add(start, side), add(end, side), sub(end, side), sub(start, side)];
};
