import {
  add,
  cross,
  distance,
  fromAngle,
  normalize,
  perpendicular,
  scale,
  sub,
  type Vec,
} from "@kvadratura/geometry";
import type { Plan } from "./schema/project";
import type { Opening, Wall } from "./schema/structure";

export type OpeningFrame = {
  opening: Opening;
  wall: Wall;
  direction: Vec;
  normal: Vec;
  wallLength: number;
  start: Vec;
  end: Vec;
};

export const openingFrame = (
  plan: Plan,
  opening: Opening,
): OpeningFrame | null => {
  const wall = plan.walls[opening.wallId];
  const from = wall && plan.nodes[wall.startNodeId];
  const to = wall && plan.nodes[wall.endNodeId];
  if (!wall || !from || !to) return null;
  const direction = normalize(sub(to, from));
  const start = add(from, scale(direction, opening.offset));
  return {
    opening,
    wall,
    direction,
    normal: perpendicular(direction),
    wallLength: distance(from, to),
    start,
    end: add(start, scale(direction, opening.width)),
  };
};

export type Leaf = { hinge: Vec; closed: Vec; open: Vec; radius: number };

export const swingLeaves = (frame: OpeningFrame, sashes: number): Leaf[] => {
  const { opening, start, end, direction, normal } = frame;
  const side = opening.swing === "inside" ? normal : scale(normal, -1);
  const leafFrom = (hinge: Vec, toward: Vec, radius: number): Leaf => ({
    hinge,
    closed: add(hinge, scale(toward, radius)),
    open: add(hinge, scale(side, radius)),
    radius,
  });
  if (sashes === 2) {
    const radius = opening.width / 2;
    return [
      leafFrom(start, direction, radius),
      leafFrom(end, scale(direction, -1), radius),
    ];
  }
  return opening.hinge === "left"
    ? [leafFrom(start, direction, opening.width)]
    : [leafFrom(end, scale(direction, -1), opening.width)];
};

export const sweepPolygon = (leaf: Leaf, steps = 8): Vec[] => {
  const from = Math.atan2(
    leaf.closed.y - leaf.hinge.y,
    leaf.closed.x - leaf.hinge.x,
  );
  const to = Math.atan2(leaf.open.y - leaf.hinge.y, leaf.open.x - leaf.hinge.x);
  let delta = to - from;
  if (delta > Math.PI) delta -= 2 * Math.PI;
  if (delta < -Math.PI) delta += 2 * Math.PI;
  const arc = Array.from({ length: steps + 1 }, (_, index) =>
    add(leaf.hinge, fromAngle(from + (delta * index) / steps, leaf.radius)),
  );
  return [leaf.hinge, ...arc];
};

const PARALLEL = 0.01;

const directionOf = (plan: Plan, wall: Wall) => {
  const start = plan.nodes[wall.startNodeId];
  const end = plan.nodes[wall.endNodeId];
  return start && end ? normalize(sub(end, start)) : null;
};

const wallsAt = (plan: Plan, wall: Wall, nodeId: string) =>
  Object.values(plan.walls).filter(
    (other) =>
      other.id !== wall.id &&
      (other.startNodeId === nodeId || other.endNodeId === nodeId),
  );

const isStraight = (plan: Plan, wall: Wall, other: Wall) => {
  const own = directionOf(plan, wall);
  const theirs = directionOf(plan, other);
  return (
    own !== null && theirs !== null && Math.abs(cross(own, theirs)) < PARALLEL
  );
};

export const continuesStraight = (plan: Plan, wall: Wall, nodeId: string) =>
  wallsAt(plan, wall, nodeId).some((other) => isStraight(plan, wall, other));

export const junctionInset = (plan: Plan, wall: Wall, nodeId: string) =>
  Math.max(
    0,
    ...wallsAt(plan, wall, nodeId)
      .filter((other) => !isStraight(plan, wall, other))
      .map((other) => other.thickness / 2),
  );

export type Clearances = {
  startInset: number;
  endInset: number;
  start: number;
  end: number;
};

export const openingClearances = (
  frame: OpeningFrame,
  plan: Plan,
): Clearances => {
  const startInset = junctionInset(plan, frame.wall, frame.wall.startNodeId);
  const endInset = junctionInset(plan, frame.wall, frame.wall.endNodeId);
  const length = Math.round(frame.wallLength);
  return {
    startInset,
    endInset,
    start: frame.opening.offset - startInset,
    end: length - frame.opening.offset - frame.opening.width - endInset,
  };
};
