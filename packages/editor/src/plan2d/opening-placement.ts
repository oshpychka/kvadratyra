import { dot, projectOnSegment, sub, type Vec } from "@kvadratura/geometry";
import { openingFrame, type Opening, type Plan } from "@kvadratura/model";
import { wallSegments } from "./plan-view";

const STEP = 10;

export type Placement = {
  wallId: string;
  offset: number;
  swing: Opening["swing"];
};

export const placeOnWall = (
  plan: Plan,
  point: Vec,
  width: number,
  reach: number,
  onlyWallId?: string,
): Placement | null => {
  let best: (Placement & { gap: number }) | null = null;
  for (const { wall, start, end } of wallSegments(plan)) {
    if (onlyWallId && wall.id !== onlyWallId) continue;
    const projection = projectOnSegment(point, start, end);
    const limit = onlyWallId ? Infinity : Math.max(reach, wall.thickness / 2);
    if (
      projection.distance > limit ||
      (best && projection.distance >= best.gap)
    )
      continue;
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    if (length < width) continue;
    const raw = projection.t * length - width / 2;
    const offset = Math.min(
      Math.floor((length - width) / STEP) * STEP,
      Math.max(0, Math.round(raw / STEP) * STEP),
    );
    const direction = sub(end, start);
    const normal = { x: -direction.y, y: direction.x };
    best = {
      wallId: wall.id,
      offset,
      swing:
        dot(sub(point, projection.point), normal) >= 0 ? "inside" : "outside",
      gap: projection.distance,
    };
  }
  return (
    best && { wallId: best.wallId, offset: best.offset, swing: best.swing }
  );
};

export const hitOpening = (plan: Plan, point: Vec, reach: number) => {
  for (const opening of Object.values(plan.openings)) {
    const frame = openingFrame(plan, opening);
    if (!frame) continue;
    const projection = projectOnSegment(point, frame.start, frame.end);
    if (
      projection.t > 0 &&
      projection.t < 1 &&
      projection.distance <= Math.max(reach, frame.wall.thickness / 2)
    )
      return opening.id;
  }
  return null;
};
