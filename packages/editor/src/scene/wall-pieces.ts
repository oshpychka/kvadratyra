import { add, normalize, scale, sub, type Vec } from "@kvadratura/geometry";
import {
  junctionInset,
  type Opening,
  type Plan,
  type Wall,
} from "@kvadratura/model";
import { MM } from "./units";

export type Piece = {
  center: [number, number, number];
  size: [number, number, number];
  angle: number;
  along: number;
};

export type WallPieces = { wall: Wall; pieces: Piece[] };

type Span = { from: number; to: number; bottom: number; top: number };

const solidSpans = (
  length: number,
  startInset: number,
  endInset: number,
  height: number,
  openings: Opening[],
): Span[] => {
  const spans: Span[] = [];
  let cursor = -startInset;
  for (const opening of [...openings].sort((a, b) => a.offset - b.offset)) {
    const from = Math.max(cursor, opening.offset);
    const to = Math.min(length + endInset, opening.offset + opening.width);
    if (to <= from) continue;
    if (from > cursor)
      spans.push({ from: cursor, to: from, bottom: 0, top: height });
    if (opening.sillHeight > 0)
      spans.push({
        from,
        to,
        bottom: 0,
        top: Math.min(height, opening.sillHeight),
      });
    const head = opening.sillHeight + opening.height;
    if (head < height) spans.push({ from, to, bottom: head, top: height });
    cursor = to;
  }
  if (cursor < length + endInset)
    spans.push({ from: cursor, to: length + endInset, bottom: 0, top: height });
  return spans;
};

const toPiece = (
  start: Vec,
  direction: Vec,
  thickness: number,
  span: Span,
): Piece => {
  const middle = add(start, scale(direction, (span.from + span.to) / 2));
  return {
    center: [middle.x * MM, ((span.bottom + span.top) / 2) * MM, middle.y * MM],
    size: [
      (span.to - span.from) * MM,
      (span.top - span.bottom) * MM,
      thickness * MM,
    ],
    angle: -Math.atan2(direction.y, direction.x),
    along: ((span.from + span.to) / 2) * MM,
  };
};

export const wallPieces = (plan: Plan): WallPieces[] => {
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
    const spans = solidSpans(
      length,
      junctionInset(plan, wall, wall.startNodeId),
      junctionInset(plan, wall, wall.endNodeId),
      wall.height,
      openingsByWall.get(wall.id) ?? [],
    );
    const direction = normalize(delta);
    return [
      {
        wall,
        pieces: spans
          .filter(
            (span) => span.to - span.from > 0 && span.top - span.bottom > 0,
          )
          .map((span) => toPiece(start, direction, wall.thickness, span)),
      },
    ];
  });
};
