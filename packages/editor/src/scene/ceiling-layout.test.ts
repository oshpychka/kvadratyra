import { defaultCeiling } from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { ceilingLayout, lowestCeiling } from "./ceiling-layout";

const floor = [
  { x: 0, y: 0 },
  { x: 4000, y: 0 },
  { x: 4000, y: 3000 },
  { x: 0, y: 3000 },
];

describe("ceilingLayout", () => {
  it("keeps a flat ceiling as one level", () => {
    const layout = ceilingLayout(floor, 2700, defaultCeiling);
    expect(layout.levels).toHaveLength(1);
    expect(layout.sides).toHaveLength(0);
  });

  it("lowers the perimeter band and lights the cove", () => {
    const layout = ceilingLayout(floor, 2700, {
      ...defaultCeiling,
      kind: "perimeterBox",
    });
    expect(layout.levels.map((level) => level.height)).toEqual([2600, 2700]);
    expect(layout.cove?.height).toBe(2600);
    expect(lowestCeiling(layout)).toBe(2600);
  });

  it("lowers only the centre for a central box", () => {
    const layout = ceilingLayout(floor, 2700, {
      ...defaultCeiling,
      kind: "centerBox",
    });
    expect(layout.levels.map((level) => level.height)).toEqual([2700, 2600]);
    expect(layout.cove).toBeNull();
  });

  it("builds two steps for a stepped ceiling", () => {
    const layout = ceilingLayout(floor, 2700, {
      ...defaultCeiling,
      kind: "stepped",
    });
    expect(layout.levels.map((level) => level.height)).toEqual([
      2600, 2650, 2700,
    ]);
    expect(layout.sides).toHaveLength(2);
  });
});
