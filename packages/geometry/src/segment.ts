import {
  add,
  cross,
  distance,
  dot,
  length,
  lerp,
  scale,
  sub,
  type Vec,
} from "./vec";

export type Projection = { t: number; point: Vec; distance: number };

export const projectOnSegment = (
  point: Vec,
  start: Vec,
  end: Vec,
): Projection => {
  const direction = sub(end, start);
  const lengthSquared = dot(direction, direction);
  const raw =
    lengthSquared === 0 ? 0 : dot(sub(point, start), direction) / lengthSquared;
  const t = Math.min(1, Math.max(0, raw));
  const projected = lerp(start, end, t);
  return { t, point: projected, distance: distance(point, projected) };
};

export type Crossing = { point: Vec; t: number; u: number };

export const segmentCrossing = (
  a: Vec,
  b: Vec,
  c: Vec,
  d: Vec,
): Crossing | null => {
  const r = sub(b, a);
  const s = sub(d, c);
  const denominator = cross(r, s);
  if (Math.abs(denominator) < 1e-9) return null;
  const offset = sub(c, a);
  const t = cross(offset, s) / denominator;
  const u = cross(offset, r) / denominator;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { point: add(a, scale(r, t)), t, u };
};

export const collinearOverlap = (
  a: Vec,
  b: Vec,
  c: Vec,
  d: Vec,
  tolerance: number,
) => {
  const direction = sub(b, a);
  const size = length(direction);
  if (size === 0) return 0;
  const lineDistance = (point: Vec) =>
    Math.abs(cross(direction, sub(point, a))) / size;
  if (lineDistance(c) > tolerance || lineDistance(d) > tolerance) return 0;
  const along = (point: Vec) => dot(sub(point, a), direction) / size;
  const [from, to] = [along(c), along(d)].sort(
    (left, right) => left - right,
  ) as [number, number];
  return Math.max(0, Math.min(size, to) - Math.max(0, from));
};
