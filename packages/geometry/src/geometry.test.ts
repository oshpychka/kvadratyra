import { describe, expect, it } from "vitest";
import { collinearOverlap, projectOnSegment, segmentCrossing } from "./segment";
import { convexOverlap, polygonDistance } from "./polygon";
import { pointAlong, snapAngle } from "./snap";

describe("segments", () => {
  it("projects a point onto a segment and clamps to its ends", () => {
    expect(
      projectOnSegment({ x: 50, y: 30 }, { x: 0, y: 0 }, { x: 100, y: 0 }),
    ).toEqual({
      t: 0.5,
      point: { x: 50, y: 0 },
      distance: 30,
    });
    expect(
      projectOnSegment({ x: -20, y: 0 }, { x: 0, y: 0 }, { x: 100, y: 0 }).t,
    ).toBe(0);
  });

  it("finds crossings and ignores parallel segments", () => {
    const crossing = segmentCrossing(
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 40, y: -50 },
      { x: 40, y: 50 },
    );
    expect(crossing?.point).toEqual({ x: 40, y: 0 });
    expect(
      segmentCrossing(
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 0, y: 10 },
        { x: 100, y: 10 },
      ),
    ).toBeNull();
    expect(
      segmentCrossing(
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 200, y: -5 },
        { x: 200, y: 5 },
      ),
    ).toBeNull();
  });

  it("measures how much two collinear segments overlap", () => {
    expect(
      collinearOverlap(
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 60, y: 0 },
        { x: 160, y: 0 },
        1,
      ),
    ).toBe(40);
    expect(
      collinearOverlap(
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 0 },
        { x: 200, y: 0 },
        1,
      ),
    ).toBe(0);
    expect(
      collinearOverlap(
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 0, y: 50 },
        { x: 100, y: 50 },
        1,
      ),
    ).toBe(0);
  });
});

describe("snapping", () => {
  it("snaps to the nearest 45 degree direction within tolerance", () => {
    const snapped = snapAngle({ x: 0, y: 0 }, { x: 1000, y: 40 }, 45, 4);
    expect(snapped.snapped).toBe(true);
    expect(snapped.point.y).toBeCloseTo(0);
    expect(snapAngle({ x: 0, y: 0 }, { x: 1000, y: 200 }, 45, 4).snapped).toBe(
      false,
    );
  });

  it("places a point at an exact distance along a direction", () => {
    const point = pointAlong({ x: 0, y: 0 }, { x: 0, y: 10 }, 3200);
    expect(point.x).toBeCloseTo(0);
    expect(point.y).toBeCloseTo(3200);
  });
});

describe("polygonDistance", () => {
  const square = (x: number, y: number, size = 100) => [
    { x, y },
    { x: x + size, y },
    { x: x + size, y: y + size },
    { x, y: y + size },
  ];

  it("measures the gap between separate shapes", () => {
    expect(polygonDistance(square(0, 0), square(150, 0))).toBe(50);
  });

  it("is zero when shapes overlap", () => {
    expect(polygonDistance(square(0, 0), square(50, 50))).toBe(0);
  });

  it("is zero when shapes touch", () => {
    expect(polygonDistance(square(0, 0), square(100, 0))).toBe(0);
  });
});

describe("convexOverlap", () => {
  const box = (x: number, y: number, w: number, h: number) => [
    { x, y },
    { x: x + w, y },
    { x: x + w, y: y + h },
    { x, y: y + h },
  ];

  it("sees overlap of rectangles with shared edges", () => {
    expect(convexOverlap(box(0, 0, 600, 600), box(300, 0, 600, 600))).toBe(
      true,
    );
  });

  it("treats touching as no overlap", () => {
    expect(convexOverlap(box(0, 0, 600, 600), box(600, 0, 600, 600))).toBe(
      false,
    );
  });

  it("ignores overlap within the tolerance", () => {
    expect(convexOverlap(box(0, 0, 600, 600), box(599, 0, 600, 600), 1)).toBe(
      false,
    );
    expect(convexOverlap(box(0, 0, 600, 600), box(598, 0, 600, 600), 1)).toBe(
      true,
    );
  });
});
