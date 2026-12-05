import { findFurnitureType, findOpeningType } from "@kvadratura/catalog";
import {
  add,
  containsPoint,
  labelPoint,
  normalize,
  perpendicular,
  projectOnSegment,
  scale,
  sub,
  type Vec,
} from "@kvadratura/geometry";
import {
  itemFootprint,
  roomShapes,
  type Plan,
  type Wall,
} from "@kvadratura/model";

export const EYE_HEIGHT = 1600;
export const CROUCH_EYE_HEIGHT = 1000;
export const BODY_RADIUS = 220;
export const STEP_HEIGHT = 200;
export const HEAD_ROOM = 150;

const START_GRID = 200;

export type Obstacle = { polygon: Vec[]; bottom: number; top: number };

type Span = { from: number; to: number };

const band = (
  start: Vec,
  direction: Vec,
  side: Vec,
  { from, to }: Span,
): Vec[] => {
  const a = add(start, scale(direction, from));
  const b = add(start, scale(direction, to));
  return [add(a, side), add(b, side), sub(b, side), sub(a, side)];
};

const gapsBetween = (length: number, doors: Span[]): Span[] => {
  const pieces: Span[] = [];
  let cursor = 0;
  for (const door of doors) {
    if (door.from > cursor) pieces.push({ from: cursor, to: door.from });
    cursor = Math.max(cursor, door.to);
  }
  if (cursor < length) pieces.push({ from: cursor, to: length });
  return pieces;
};

const wallObstacles = (plan: Plan, wall: Wall): Obstacle[] => {
  const start = plan.nodes[wall.startNodeId];
  const end = plan.nodes[wall.endNodeId];
  if (!start || !end) return [];
  const along = sub(end, start);
  const length = Math.hypot(along.x, along.y);
  if (length === 0) return [];
  const direction = normalize(along);
  const side = scale(perpendicular(direction), wall.thickness / 2);
  const doors = Object.values(plan.openings)
    .filter(
      (opening) =>
        opening.wallId === wall.id &&
        findOpeningType(opening.catalogId)?.kind === "door",
    )
    .sort((a, b) => a.offset - b.offset);
  const solid = gapsBetween(
    length,
    doors.map((door) => ({ from: door.offset, to: door.offset + door.width })),
  ).map((span) => ({
    polygon: band(start, direction, side, span),
    bottom: 0,
    top: wall.height,
  }));
  const lintels = doors.map((door) => ({
    polygon: band(start, direction, side, {
      from: door.offset,
      to: door.offset + door.width,
    }),
    bottom: door.sillHeight + door.height,
    top: wall.height,
  }));
  return [...solid, ...lintels];
};

export const walkObstacles = (plan: Plan): Obstacle[] => [
  ...Object.values(plan.walls).flatMap((wall) => wallObstacles(plan, wall)),
  ...Object.values(plan.items)
    .filter((item) => findFurnitureType(item.catalogId)?.role !== "rug")
    .map((item) => ({
      polygon: itemFootprint(item),
      bottom: item.position.z,
      top: item.position.z + item.size.height,
    })),
];

const touches = (polygon: readonly Vec[], point: Vec, radius: number) =>
  containsPoint(polygon, point) ||
  polygon.some((corner, index) => {
    const next = polygon[(index + 1) % polygon.length]!;
    const foot = projectOnSegment(point, corner, next).point;
    return Math.hypot(point.x - foot.x, point.y - foot.y) < radius;
  });

export type Body = { feet: number; height: number };

export const blocked = (obstacles: Obstacle[], point: Vec, body: Body) =>
  obstacles.some(
    (obstacle) =>
      obstacle.top > body.feet + STEP_HEIGHT &&
      obstacle.bottom < body.feet + body.height &&
      touches(obstacle.polygon, point, BODY_RADIUS),
  );

export const moveBody = (
  obstacles: Obstacle[],
  from: Vec,
  delta: Vec,
  body: Body,
): Vec => {
  const tries = [
    add(from, delta),
    { x: from.x + delta.x, y: from.y },
    { x: from.x, y: from.y + delta.y },
  ];
  return tries.find((point) => !blocked(obstacles, point, body)) ?? from;
};

export const headroomAt = (obstacles: Obstacle[], point: Vec, feet: number) =>
  obstacles.reduce(
    (lowest, obstacle) =>
      obstacle.bottom > feet + STEP_HEIGHT &&
      obstacle.bottom < lowest &&
      touches(obstacle.polygon, point, BODY_RADIUS)
        ? obstacle.bottom
        : lowest,
    Infinity,
  );

export const groundAt = (obstacles: Obstacle[], point: Vec, feet: number) =>
  obstacles.reduce(
    (ground, obstacle) =>
      obstacle.top <= feet + STEP_HEIGHT &&
      obstacle.top > ground &&
      containsPoint(obstacle.polygon, point)
        ? obstacle.top
        : ground,
    0,
  );

const area = (polygon: readonly Vec[]) =>
  Math.abs(
    polygon.reduce((sum, corner, index) => {
      const next = polygon[(index + 1) % polygon.length]!;
      return sum + corner.x * next.y - next.x * corner.y;
    }, 0) / 2,
  );

const freeSpotIn = (obstacles: Obstacle[], floor: Vec[], body: Body) => {
  const preferred = labelPoint(floor);
  if (!blocked(obstacles, preferred, body)) return preferred;
  const xs = floor.map((corner) => corner.x);
  const ys = floor.map((corner) => corner.y);
  for (let y = Math.min(...ys); y <= Math.max(...ys); y += START_GRID)
    for (let x = Math.min(...xs); x <= Math.max(...xs); x += START_GRID) {
      const point = { x, y };
      if (containsPoint(floor, point) && !blocked(obstacles, point, body))
        return point;
    }
  return null;
};

export type StartSpot = { point: Vec; yaw: number };

export const startSpot = (plan: Plan, obstacles: Obstacle[]): StartSpot => {
  const body = { feet: 0, height: EYE_HEIGHT + HEAD_ROOM };
  const floors = roomShapes(plan)
    .map(({ floor }) => floor)
    .sort((a, b) => area(b) - area(a));
  for (const floor of floors) {
    const point = freeSpotIn(obstacles, floor, body);
    if (!point) continue;
    const far = floor
      .map((corner, index) => {
        const next = floor[(index + 1) % floor.length]!;
        return { x: (corner.x + next.x) / 2, y: (corner.y + next.y) / 2 };
      })
      .reduce((best, middle) =>
        Math.hypot(middle.x - point.x, middle.y - point.y) >
        Math.hypot(best.x - point.x, best.y - point.y)
          ? middle
          : best,
      );
    const look = normalize(sub(far, point));
    return { point, yaw: Math.atan2(-look.x, -look.y) };
  }
  return { point: { x: 0, y: 0 }, yaw: 0 };
};

export const forwardOf = (yaw: number): Vec => ({
  x: -Math.sin(yaw),
  y: -Math.cos(yaw),
});

export const rightOf = (yaw: number): Vec => {
  const forward = forwardOf(yaw);
  return { x: -forward.y, y: forward.x };
};
