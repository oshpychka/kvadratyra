import {
  add,
  dot,
  normalize,
  perpendicular,
  projectOnSegment,
  scale,
  segmentCrossing,
  sub,
  type Vec,
} from "@kvadratura/geometry";
import type { Plan } from "@kvadratura/model";

export type WallFace = { a: Vec; b: Vec; normal: Vec; wallId: string };

export const wallFaces = (plan: Plan): WallFace[] =>
  Object.values(plan.walls).flatMap((wall) => {
    const start = plan.nodes[wall.startNodeId];
    const end = plan.nodes[wall.endNodeId];
    if (!start || !end) return [];
    const normal = perpendicular(normalize(sub(end, start)));
    const offset = scale(normal, wall.thickness / 2);
    return [
      { a: add(start, offset), b: add(end, offset), normal, wallId: wall.id },
      {
        a: sub(start, offset),
        b: sub(end, offset),
        normal: scale(normal, -1),
        wallId: wall.id,
      },
    ];
  });

export const faceDistance = (face: WallFace, point: Vec) =>
  dot(sub(point, face.a), face.normal);

export const nearestFace = (faces: WallFace[], point: Vec, reach: number) => {
  let best: { face: WallFace; distance: number; foot: Vec } | null = null;
  for (const face of faces) {
    const distance = faceDistance(face, point);
    if (distance < -1 || distance > reach) continue;
    const projection = projectOnSegment(point, face.a, face.b);
    if (projection.t <= 0 || projection.t >= 1) continue;
    if (!best || distance < best.distance)
      best = { face, distance, foot: projection.point };
  }
  return best;
};

const RAY = 20000;

export const rayToFaces = (faces: WallFace[], origin: Vec, direction: Vec) => {
  const far = add(origin, scale(direction, RAY));
  let nearest: number | null = null;
  for (const face of faces) {
    if (dot(face.normal, direction) >= 0) continue;
    const crossing = segmentCrossing(origin, far, face.a, face.b);
    if (!crossing) continue;
    const distance = crossing.t * RAY;
    if (nearest === null || distance < nearest) nearest = distance;
  }
  return nearest;
};
