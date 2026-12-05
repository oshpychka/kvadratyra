import {
  add,
  cross,
  distance,
  normalize,
  perpendicular,
  scale,
  sub,
  type Vec,
} from "./vec";
import { projectOnSegment, segmentCrossing } from "./segment";

const lineIntersection = (p: Vec, r: Vec, q: Vec, s: Vec) => {
  const denominator = cross(r, s);
  if (Math.abs(denominator) < 1e-9) return null;
  return add(p, scale(r, cross(sub(q, p), s) / denominator));
};

export const insetPolygon = (
  points: readonly Vec[],
  offsets: readonly number[],
) => {
  const count = points.length;
  const lines = points.map((point, index) => {
    const direction = normalize(sub(points[(index + 1) % count]!, point));
    return {
      origin: add(point, scale(perpendicular(direction), offsets[index] ?? 0)),
      direction,
    };
  });
  return points.map((point, index) => {
    const previous = lines[(index - 1 + count) % count]!;
    const current = lines[index]!;
    return (
      lineIntersection(
        previous.origin,
        previous.direction,
        current.origin,
        current.direction,
      ) ?? current.origin
    );
  });
};

export const containsPoint = (polygon: readonly Vec[], point: Vec) => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const a = polygon[i]!;
    const b = polygon[j]!;
    if (
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
    )
      inside = !inside;
  }
  return inside;
};

const edgeDistance = (polygon: readonly Vec[], point: Vec) =>
  Math.min(
    ...polygon.map(
      (start, index) =>
        projectOnSegment(point, start, polygon[(index + 1) % polygon.length]!)
          .distance,
    ),
  );

export const labelPoint = (polygon: readonly Vec[], samples = 12): Vec => {
  const xs = polygon.map((point) => point.x);
  const ys = polygon.map((point) => point.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const width = Math.max(...xs) - minX;
  const height = Math.max(...ys) - minY;
  let best = { point: polygon[0] ?? { x: 0, y: 0 }, clearance: -1 };
  for (let i = 0; i <= samples; i += 1) {
    for (let j = 0; j <= samples; j += 1) {
      const point = {
        x: minX + (width * i) / samples,
        y: minY + (height * j) / samples,
      };
      if (!containsPoint(polygon, point)) continue;
      const clearance = edgeDistance(polygon, point);
      if (clearance > best.clearance) best = { point, clearance };
    }
  }
  return best.point;
};

export const polygonEdgeLengths = (polygon: readonly Vec[]) =>
  polygon.map((point, index) =>
    distance(point, polygon[(index + 1) % polygon.length]!),
  );

export const polygonsOverlap = (a: readonly Vec[], b: readonly Vec[]) => {
  for (let i = 0; i < a.length; i += 1)
    for (let j = 0; j < b.length; j += 1) {
      const crossing = segmentCrossing(
        a[i]!,
        a[(i + 1) % a.length]!,
        b[j]!,
        b[(j + 1) % b.length]!,
      );
      if (
        crossing &&
        crossing.t > 1e-6 &&
        crossing.t < 1 - 1e-6 &&
        crossing.u > 1e-6 &&
        crossing.u < 1 - 1e-6
      )
        return true;
    }
  const centroid = (points: readonly Vec[]) => ({
    x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
    y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
  });
  return containsPoint(a, centroid(b)) || containsPoint(b, centroid(a));
};

export const polygonDistance = (a: readonly Vec[], b: readonly Vec[]) => {
  if (polygonsOverlap(a, b)) return 0;
  const edgesOf = (points: readonly Vec[]) =>
    points.map((point, index) => [point, points[(index + 1) % points.length]!]);
  let best = Infinity;
  for (const [start, end] of edgesOf(b))
    for (const point of a)
      best = Math.min(best, projectOnSegment(point, start!, end!).distance);
  for (const [start, end] of edgesOf(a))
    for (const point of b)
      best = Math.min(best, projectOnSegment(point, start!, end!).distance);
  return best;
};

const projectOnto = (polygon: readonly Vec[], axis: Vec) => {
  let min = Infinity;
  let max = -Infinity;
  for (const point of polygon) {
    const value = point.x * axis.x + point.y * axis.y;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  return { min, max };
};

const edgeNormals = (polygon: readonly Vec[]) =>
  polygon.map((point, index) => {
    const next = polygon[(index + 1) % polygon.length]!;
    return normalize({ x: point.y - next.y, y: next.x - point.x });
  });

export const convexOverlap = (
  a: readonly Vec[],
  b: readonly Vec[],
  tolerance = 0,
) =>
  [...edgeNormals(a), ...edgeNormals(b)].every((axis) => {
    const first = projectOnto(a, axis);
    const second = projectOnto(b, axis);
    return (
      Math.min(first.max, second.max) - Math.max(first.min, second.min) >
      tolerance
    );
  });
