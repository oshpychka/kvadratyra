import { insetPolygon, type Vec } from "@kvadratura/geometry";
import type { Ceiling } from "@kvadratura/model";

export type CeilingLevel = { outer: Vec[]; hole: Vec[] | null; height: number };
export type CeilingSide = { points: Vec[]; bottom: number; top: number };
export type CeilingLayout = {
  levels: CeilingLevel[];
  sides: CeilingSide[];
  cove: { points: Vec[]; height: number } | null;
};

const inset = (points: Vec[], amount: number) =>
  insetPolygon(
    points,
    points.map(() => amount),
  );

export const ceilingLayout = (
  floor: Vec[],
  height: number,
  ceiling: Ceiling,
): CeilingLayout => {
  const { kind, boxWidth, boxDrop } = ceiling;
  if (kind === "flat")
    return {
      levels: [{ outer: floor, hole: null, height }],
      sides: [],
      cove: null,
    };
  const inner = inset(floor, boxWidth);
  if (kind === "centerBox")
    return {
      levels: [
        { outer: floor, hole: inner, height },
        { outer: inner, hole: null, height: height - boxDrop },
      ],
      sides: [{ points: inner, bottom: height - boxDrop, top: height }],
      cove: null,
    };
  if (kind === "perimeterBox")
    return {
      levels: [
        { outer: floor, hole: inner, height: height - boxDrop },
        { outer: inner, hole: null, height },
      ],
      sides: [{ points: inner, bottom: height - boxDrop, top: height }],
      cove: ceiling.ledOn ? { points: inner, height: height - boxDrop } : null,
    };
  const middle = inset(floor, boxWidth * 2);
  const half = Math.round(boxDrop / 2);
  return {
    levels: [
      { outer: floor, hole: inner, height: height - boxDrop },
      { outer: inner, hole: middle, height: height - half },
      { outer: middle, hole: null, height },
    ],
    sides: [
      { points: inner, bottom: height - boxDrop, top: height - half },
      { points: middle, bottom: height - half, top: height },
    ],
    cove: ceiling.ledOn ? { points: inner, height: height - boxDrop } : null,
  };
};

export const lowestCeiling = (layout: CeilingLayout) =>
  Math.min(...layout.levels.map((level) => level.height));
