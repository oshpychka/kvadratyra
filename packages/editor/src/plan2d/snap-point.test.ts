import { createBoxProject } from "@kvadratura/catalog";
import { activePlan } from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { snapPoint } from "./snap-point";

const plan = activePlan(
  createBoxProject({ projectName: "Квартира", variantName: "Варіант 1" }),
);

const base = { plan, tolerance: 100, enabled: true, origin: null };

describe("snapPoint", () => {
  it("prefers an existing corner within tolerance", () => {
    const result = snapPoint({ ...base, cursor: { x: 40, y: -30 } });
    expect(result.target.kind).toBe("node");
    expect(result.point).toEqual({ x: 0, y: 0 });
  });

  it("lands on a wall when the cursor is over it", () => {
    const result = snapPoint({ ...base, cursor: { x: 1234, y: 20 } });
    expect(result.target.kind).toBe("wall");
    expect(result.point).toEqual({ x: 1234, y: 0 });
  });

  it("locks to 90 degrees from the drawing origin", () => {
    const result = snapPoint({
      ...base,
      origin: { x: 1000, y: 1000 },
      cursor: { x: 2500, y: 1060 },
    });
    expect(result.target.kind).toBe("angle");
    expect(result.point.y).toBe(1000);
  });

  it("aligns with corners of other walls", () => {
    const result = snapPoint({
      ...base,
      origin: { x: 1000, y: 1000 },
      cursor: { x: 1030, y: 4950 },
    });
    expect(result.point).toEqual({ x: 1000, y: 5000 });
    expect(result.guides).toHaveLength(1);
  });

  it("keeps the raw position on a 1 cm grid when snapping is off", () => {
    const result = snapPoint({
      ...base,
      enabled: false,
      cursor: { x: 43, y: -28 },
    });
    expect(result).toEqual({
      point: { x: 40, y: -30 },
      target: { kind: "free" },
      guides: [],
    });
  });
});
