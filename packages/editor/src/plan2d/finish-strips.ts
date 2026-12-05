import {
  add,
  cross,
  dot,
  normalize,
  perpendicular,
  scale,
  sub,
  type Vec,
} from "@kvadratura/geometry";
import {
  finishKey,
  roomShapes,
  type Finish,
  type Plan,
  type WallSide,
} from "@kvadratura/model";
import { wallSegments } from "./plan-view";

export type FinishStrip = {
  key: string;
  finish: Finish;
  start: Vec;
  end: Vec;
  inward: Vec;
};

const FACE_TOLERANCE = 2;
const PARALLEL = 0.01;
const MIN_LENGTH = 1;

const edgesOf = (polygon: Vec[]) =>
  polygon.map(
    (point, index) => [point, polygon[(index + 1) % polygon.length]!] as const,
  );

export const finishStrips = (plan: Plan): FinishStrip[] => {
  const segments = wallSegments(plan);
  return roomShapes(plan).flatMap(({ room, floor }) =>
    edgesOf(floor).flatMap(([a, b], edgeIndex) =>
      segments.flatMap(({ wall, start, end }) => {
        const along = sub(end, start);
        const length = Math.hypot(along.x, along.y);
        if (length === 0) return [];
        const direction = normalize(along);
        if (Math.abs(cross(normalize(sub(b, a)), direction)) > PARALLEL)
          return [];
        const normal = perpendicular(direction);
        const offsetA = dot(sub(a, start), normal);
        const offsetB = dot(sub(b, start), normal);
        const half = wall.thickness / 2;
        if (
          Math.sign(offsetA) !== Math.sign(offsetB) ||
          Math.abs(Math.abs(offsetA) - half) > FACE_TOLERANCE ||
          Math.abs(Math.abs(offsetB) - half) > FACE_TOLERANCE
        )
          return [];
        const tA = dot(sub(a, start), direction);
        const tB = dot(sub(b, start), direction);
        const from = Math.max(Math.min(tA, tB), 0);
        const to = Math.min(Math.max(tA, tB), length);
        if (to - from < MIN_LENGTH) return [];
        const side: WallSide = offsetA > 0 ? "left" : "right";
        const finish = wall[finishKey(side)];
        if (!finish) return [];
        const face = scale(normal, offsetA);
        return [
          {
            key: `${room.id}:${edgeIndex}:${wall.id}`,
            finish,
            start: add(add(start, scale(direction, from)), face),
            end: add(add(start, scale(direction, to)), face),
            inward: scale(normal, Math.sign(offsetA)),
          },
        ];
      }),
    ),
  );
};
