import { dot, normalize, sub, type Vec } from "@kvadratura/geometry";
import {
  continuesStraight,
  junctionInset,
  wallJoints,
  type Opening,
  type WallJoint,
  type Plan,
  type Wall,
} from "@kvadratura/model";

export type Outline = Vec[];
export type WallPart = { outline: Outline; holes: Outline[] };
export type EndCut = { at: number; left: number; right: number };
export type WallBody = {
  wall: Wall;
  origin: Vec;
  direction: Vec;
  along: number;
  parts: WallPart[];
  openEnds: number[];
  cuts: EndCut[];
};

type Cut = { from: number; to: number; bottom: number; top: number };

const EDGE = 0.5;
const STRAIGHT_OVERLAP = 1;

const p = (x: number, y: number): Vec => ({ x, y });

const cutsOf = (
  openings: Opening[],
  from: number,
  to: number,
  height: number,
) =>
  openings
    .map((opening) => ({
      from: Math.max(from, opening.offset),
      to: Math.min(to, opening.offset + opening.width),
      bottom: Math.max(0, opening.sillHeight),
      top: Math.min(height, opening.sillHeight + opening.height),
    }))
    .filter((cut) => cut.to - cut.from > EDGE && cut.top - cut.bottom > EDGE)
    .sort((a, b) => a.from - b.from);

const reachesFloor = (cut: Cut) => cut.bottom <= EDGE;
const reachesTop = (cut: Cut, height: number) => cut.top >= height - EDGE;

const partOf = (
  from: number,
  to: number,
  height: number,
  cuts: Cut[],
): WallPart => {
  const inside = cuts.filter(
    (cut) => cut.from >= from - EDGE && cut.to <= to + EDGE,
  );
  const outline: Outline = [p(from, 0)];
  for (const cut of inside.filter(reachesFloor))
    outline.push(
      p(cut.from, 0),
      p(cut.from, cut.top),
      p(cut.to, cut.top),
      p(cut.to, 0),
    );
  outline.push(p(to, 0), p(to, height));
  for (const cut of inside.filter((item) => reachesTop(item, height)).reverse())
    outline.push(
      p(cut.to, height),
      p(cut.to, cut.bottom),
      p(cut.from, cut.bottom),
      p(cut.from, height),
    );
  outline.push(p(from, height));
  return {
    outline: outline.filter(
      (point, index) =>
        index === 0 ||
        Math.abs(point.x - outline[index - 1]!.x) > EDGE ||
        Math.abs(point.y - outline[index - 1]!.y) > EDGE,
    ),
    holes: inside
      .filter((cut) => !reachesFloor(cut) && !reachesTop(cut, height))
      .map((cut) => [
        p(cut.from, cut.bottom),
        p(cut.to, cut.bottom),
        p(cut.to, cut.top),
        p(cut.from, cut.top),
      ]),
  };
};

export const wallParts = (
  from: number,
  to: number,
  height: number,
  openings: Opening[],
): WallPart[] => {
  const cuts = cutsOf(openings, from, to, height);
  const through = cuts.filter(
    (cut) => reachesFloor(cut) && reachesTop(cut, height),
  );
  const ranges: [number, number][] = [];
  let cursor = from;
  for (const cut of through) {
    if (cut.from - cursor > EDGE) ranges.push([cursor, cut.from]);
    cursor = Math.max(cursor, cut.to);
  }
  if (to - cursor > EDGE) ranges.push([cursor, to]);
  const partial = cuts.filter((cut) => !through.includes(cut));
  return ranges.map(([start, end]) => partOf(start, end, height, partial));
};

const othersAt = (plan: Plan, wall: Wall, nodeId: string) =>
  Object.values(plan.walls).filter(
    (other) =>
      other.id !== wall.id &&
      (other.startNodeId === nodeId || other.endNodeId === nodeId),
  );

const throughWallAt = (plan: Plan, wall: Wall, nodeId: string) =>
  othersAt(plan, wall, nodeId).find((other) =>
    continuesStraight(plan, other, nodeId),
  );

const insetAt = (plan: Plan, wall: Wall, nodeId: string) => {
  if (continuesStraight(plan, wall, nodeId)) return STRAIGHT_OVERLAP;
  const through = throughWallAt(plan, wall, nodeId);
  if (through) return STRAIGHT_OVERLAP - through.thickness / 2;
  const others = othersAt(plan, wall, nodeId);
  const [corner] = others;
  if (others.length === 1 && corner && corner.id < wall.id)
    return STRAIGHT_OVERLAP - corner.thickness / 2;
  return junctionInset(plan, wall, nodeId);
};

const cutOf = (
  joint: WallJoint,
  place: (reach: number) => number,
): EndCut | null => {
  if (joint.kind !== "corner" && joint.kind !== "branch") return null;
  const overlap = joint.kind === "branch" ? STRAIGHT_OVERLAP : 0;
  const left = place(joint.left + overlap);
  const right = place(joint.right + overlap);
  return { at: (left + right) / 2, left, right };
};

const startOf = (plan: Plan, wall: Wall) =>
  0 - insetAt(plan, wall, wall.startNodeId);

export const wallBodies = (plan: Plan): WallBody[] => {
  const openingsByWall = new Map<string, Opening[]>();
  for (const opening of Object.values(plan.openings))
    openingsByWall.set(opening.wallId, [
      ...(openingsByWall.get(opening.wallId) ?? []),
      opening,
    ]);
  return Object.values(plan.walls).flatMap((wall) => {
    const start = plan.nodes[wall.startNodeId];
    const end = plan.nodes[wall.endNodeId];
    if (!start || !end) return [];
    const delta = sub(end, start);
    const length = Math.hypot(delta.x, delta.y);
    if (length === 0) return [];
    const direction = normalize(delta);
    const joints = wallJoints(plan, wall);
    const startCut = cutOf(joints.start, (reach) => -reach);
    const endCut = cutOf(joints.end, (reach) => length + reach);
    const from = startCut?.at ?? startOf(plan, wall);
    const to = endCut?.at ?? length + insetAt(plan, wall, wall.endNodeId);
    const openEnds = [
      ...(continuesStraight(plan, wall, wall.startNodeId) ? [from] : []),
      ...(continuesStraight(plan, wall, wall.endNodeId) ? [to] : []),
    ];
    return [
      {
        wall,
        origin: start,
        direction,
        along: dot(start, direction),
        parts: wallParts(
          from,
          to,
          wall.height,
          openingsByWall.get(wall.id) ?? [],
        ),
        openEnds,
        cuts: [startCut, endCut].filter((cut): cut is EndCut => cut !== null),
      },
    ];
  });
};
