import { findOpeningType, type OpeningType } from "@kvadratura/catalog";
import { lerp } from "@kvadratura/geometry";
import {
  openingFrame,
  type ChangeSet,
  type OpeningFrame,
  type Plan,
  type Point2,
} from "@kvadratura/model";
import { isWallTouched } from "./touched-walls";

export type PlacedOpening = OpeningFrame & { type: OpeningType };

export const placedOpenings = (plan: Plan): PlacedOpening[] =>
  Object.values(plan.openings).flatMap((opening) => {
    const frame = openingFrame(plan, opening);
    const type = findOpeningType(opening.catalogId);
    return frame && type ? [{ ...frame, type }] : [];
  });

export const isOpeningTouched = (placed: PlacedOpening, change: ChangeSet) =>
  change.all ||
  Boolean(change.entities.openings?.has(placed.opening.id)) ||
  isWallTouched(placed.wall, change);

export const middleOf = (placed: PlacedOpening): Point2 => {
  const point = lerp(placed.start, placed.end, 0.5);
  return { x: Math.round(point.x), y: Math.round(point.y) };
};
