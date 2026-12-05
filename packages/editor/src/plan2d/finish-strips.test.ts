import { createStarterProject } from "@kvadratura/catalog";
import { distance } from "@kvadratura/geometry";
import { activePlan, type Plan } from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { finishStrips } from "./finish-strips";

const starter = () =>
  activePlan(createStarterProject({ projectName: "a", variantName: "b" }));

const withoutFinishes = (plan: Plan): Plan => ({
  ...plan,
  walls: Object.fromEntries(
    Object.entries(plan.walls).map(([id, wall]) => [
      id,
      { ...wall, finishLeft: null, finishRight: null },
    ]),
  ),
});

describe("finishStrips", () => {
  it("runs along every finished inner face", () => {
    const strips = finishStrips(starter());
    const lengths = strips
      .map((strip) => Math.round(distance(strip.start, strip.end)))
      .sort((a, b) => a - b);
    expect(lengths).toEqual([3600, 3600, 4600, 4600]);
  });

  it("points into the room", () => {
    for (const strip of finishStrips(starter())) {
      const inside = {
        x: (strip.start.x + strip.end.x) / 2 + strip.inward.x * 100,
        y: (strip.start.y + strip.end.y) / 2 + strip.inward.y * 100,
      };
      expect(inside.x).toBeGreaterThan(200);
      expect(inside.x).toBeLessThan(3800);
      expect(inside.y).toBeGreaterThan(200);
      expect(inside.y).toBeLessThan(4800);
    }
  });

  it("skips faces without a finish", () => {
    expect(finishStrips(withoutFinishes(starter()))).toEqual([]);
  });
});
