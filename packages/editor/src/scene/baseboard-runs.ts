import {
  cross,
  dot,
  normalize,
  perpendicular,
  sub,
  lerp,
  type Vec,
} from "@kvadratura/geometry";
import type { OpeningFrame } from "@kvadratura/model";

export type Run = { from: Vec; to: Vec; inward: Vec };

const PARALLEL = 0.01;
const SLACK = 5;

const cutsOnEdge = (start: Vec, end: Vec, doors: OpeningFrame[]) => {
  const direction = normalize(sub(end, start));
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  return doors.flatMap((door) => {
    if (Math.abs(cross(direction, door.direction)) > PARALLEL) return [];
    const gap = Math.abs(cross(direction, sub(door.start, start)));
    if (gap > door.wall.thickness / 2 + SLACK) return [];
    const a = dot(sub(door.start, start), direction);
    const b = dot(sub(door.end, start), direction);
    const from = Math.max(0, Math.min(a, b));
    const to = Math.min(length, Math.max(a, b));
    return to > from ? [{ from: from / length, to: to / length }] : [];
  });
};

export const baseboardRuns = (floor: Vec[], doors: OpeningFrame[]): Run[] =>
  floor.flatMap((start, index) => {
    const end = floor[(index + 1) % floor.length]!;
    const inward = perpendicular(normalize(sub(end, start)));
    const cuts = cutsOnEdge(start, end, doors).sort((a, b) => a.from - b.from);
    const runs: Run[] = [];
    let cursor = 0;
    for (const cut of cuts) {
      if (cut.from > cursor)
        runs.push({
          from: lerp(start, end, cursor),
          to: lerp(start, end, cut.from),
          inward,
        });
      cursor = Math.max(cursor, cut.to);
    }
    if (cursor < 1)
      runs.push({ from: lerp(start, end, cursor), to: end, inward });
    return runs;
  });
