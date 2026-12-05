import {
  add,
  cross,
  normalize,
  perpendicular,
  scale,
  sub,
  type Vec,
} from "@kvadratura/geometry";
import type { Plan } from "./schema/project";
import type { Wall } from "./schema/structure";

export type WallJoint = { left: number; right: number; kind: JointKind };

export type JointKind = "free" | "straight" | "corner" | "branch" | "hub";

export type WallJoints = { start: WallJoint; end: WallJoint };

const PARALLEL = 0.01;
const MITER_LIMIT = 4;

type Spoke = { wall: Wall; away: Vec; angle: number };

const awayFrom = (plan: Plan, wall: Wall, nodeId: string): Vec | null => {
  const node = plan.nodes[nodeId];
  const otherId =
    wall.startNodeId === nodeId ? wall.endNodeId : wall.startNodeId;
  const other = plan.nodes[otherId];
  if (!node || !other) return null;
  const delta = sub(other, node);
  return delta.x === 0 && delta.y === 0 ? null : normalize(delta);
};

const spokesAt = (plan: Plan, nodeId: string): Spoke[] =>
  Object.values(plan.walls)
    .filter((wall) => wall.startNodeId === nodeId || wall.endNodeId === nodeId)
    .flatMap((wall) => {
      const away = awayFrom(plan, wall, nodeId);
      return away ? [{ wall, away, angle: Math.atan2(away.y, away.x) }] : [];
    })
    .sort((a, b) => a.angle - b.angle);

const reachAlong = (
  own: Spoke,
  ownSide: number,
  other: Spoke,
  otherSide: number,
) => {
  const denominator = cross(own.away, other.away);
  if (Math.abs(denominator) < PARALLEL) return 0;
  const from = scale(
    perpendicular(own.away),
    (ownSide * own.wall.thickness) / 2,
  );
  const to = scale(
    perpendicular(other.away),
    (otherSide * other.wall.thickness) / 2,
  );
  const reach = cross(sub(to, from), other.away) / denominator;
  const limit =
    MITER_LIMIT * Math.max(own.wall.thickness, other.wall.thickness);
  return Math.abs(reach) > limit ? 0 : reach;
};

const FREE: WallJoint = { left: 0, right: 0, kind: "free" };

const jointAt = (plan: Plan, wall: Wall, nodeId: string): WallJoint => {
  const spokes = spokesAt(plan, nodeId);
  const index = spokes.findIndex((spoke) => spoke.wall.id === wall.id);
  if (index < 0 || spokes.length < 2) return FREE;
  const own = spokes[index]!;
  const others = spokes.filter((spoke) => spoke !== own);
  if (others.some((spoke) => Math.abs(cross(spoke.away, own.away)) < PARALLEL))
    return { left: 0, right: 0, kind: "straight" };
  const counter = spokes[(index + 1) % spokes.length]!;
  const clockwise = spokes[(index - 1 + spokes.length) % spokes.length]!;
  const counterReach = -reachAlong(own, 1, counter, -1);
  const clockwiseReach = -reachAlong(own, -1, clockwise, 1);
  const straightRun = others.some((a) =>
    others.some((b) => a !== b && Math.abs(cross(a.away, b.away)) < PARALLEL),
  );
  const kind: JointKind =
    others.length === 1 ? "corner" : straightRun ? "branch" : "hub";
  return nodeId === wall.startNodeId
    ? { left: counterReach, right: clockwiseReach, kind }
    : { left: clockwiseReach, right: counterReach, kind };
};

export const wallJoints = (plan: Plan, wall: Wall): WallJoints => ({
  start: jointAt(plan, wall, wall.startNodeId),
  end: jointAt(plan, wall, wall.endNodeId),
});

export const jointedOutline = (plan: Plan, wall: Wall): Vec[] | null => {
  const start = plan.nodes[wall.startNodeId];
  const end = plan.nodes[wall.endNodeId];
  if (!start || !end) return null;
  const direction = normalize(sub(end, start));
  if (Number.isNaN(direction.x)) return null;
  const side = scale(perpendicular(direction), wall.thickness / 2);
  const joints = wallJoints(plan, wall);
  const at = (point: Vec, offset: Vec, along: number) =>
    add(add(point, offset), scale(direction, along));
  return [
    at(start, scale(side, -1), -joints.start.right),
    at(end, scale(side, -1), joints.end.right),
    { x: end.x, y: end.y },
    at(end, side, joints.end.left),
    at(start, side, -joints.start.left),
    { x: start.x, y: start.y },
  ];
};
