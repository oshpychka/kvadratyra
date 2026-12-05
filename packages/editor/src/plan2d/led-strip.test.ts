import { describe, expect, it } from "vitest";
import { appendPoint, MAX_STRIP_POINTS, stripPoint } from "./led-strip";

describe("led strip drawing", () => {
  it("straightens a nearly horizontal segment", () => {
    expect(stripPoint({ x: 0, y: 0 }, { x: 1000, y: 40 }).y).toBe(0);
  });

  it("skips a repeated click on the same spot", () => {
    const points = appendPoint([{ x: 0, y: 0 }], { x: 3, y: 2 });
    expect(points).toHaveLength(1);
  });

  it("stops at the point limit", () => {
    const full = Array.from({ length: MAX_STRIP_POINTS }, (_, index) => ({
      x: index * 100,
      y: 0,
    }));
    expect(appendPoint(full, { x: 0, y: 5000 })).toHaveLength(MAX_STRIP_POINTS);
  });
});
