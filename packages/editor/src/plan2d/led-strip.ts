import { distance, snapAngle, type Vec } from "@kvadratura/geometry";
import type { LightDraft } from "@kvadratura/model";

const ANGLE_STEP = 45;
const ANGLE_TOLERANCE = 6;
const MIN_STEP = 10;
export const MAX_STRIP_POINTS = 256;

export const stripPoint = (previous: Vec | undefined, cursor: Vec): Vec => {
  const snapped = previous
    ? snapAngle(previous, cursor, ANGLE_STEP, ANGLE_TOLERANCE).point
    : cursor;
  return { x: Math.round(snapped.x), y: Math.round(snapped.y) };
};

export const appendPoint = (points: readonly Vec[], cursor: Vec): Vec[] => {
  if (points.length >= MAX_STRIP_POINTS) return [...points];
  const point = stripPoint(points.at(-1), cursor);
  const last = points.at(-1);
  return last && distance(last, point) < MIN_STEP
    ? [...points]
    : [...points, point];
};

export const stripDraft = (
  base: LightDraft,
  points: readonly Vec[],
): LightDraft | null => {
  if (points.length === 0) return null;
  const z = base.position.z;
  const first = points[0]!;
  return {
    ...base,
    position: { x: first.x, y: first.y, z },
    points: points.map((point) => ({ x: point.x, y: point.y, z })),
  };
};
