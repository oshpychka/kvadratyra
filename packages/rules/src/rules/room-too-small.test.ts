import {
  activePlan,
  addWallSegment,
  createProject,
  firstLevelId,
  FULL_CHANGE,
  type Point2,
  type Project,
} from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { roomTooSmall } from "./room-too-small";

const room = (width: number, depth: number, thickness = 100): Project => {
  const base = createProject({ name: "Квартира", variantName: "Варіант 1" });
  const levelId = firstLevelId(activePlan(base));
  const corners: Point2[] = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: depth },
    { x: 0, y: depth },
  ];
  return corners.reduce(
    (project, corner, index) =>
      addWallSegment(levelId, corner, corners[(index + 1) % 4]!, {
        kind: "partition",
        loadBearing: false,
        structureMaterial: "drywall",
        thickness,
        height: 2700,
      }).run(project),
    base,
  );
};

describe("room.too-small", () => {
  it("hints at a room under 1 m2", () => {
    expect(roomTooSmall.check(room(900, 900), FULL_CHANGE)).toHaveLength(1);
  });

  it("stays quiet for a normal room", () => {
    expect(roomTooSmall.check(room(3000, 4000), FULL_CHANGE)).toEqual([]);
  });

  it("measures the floor between wall faces", () => {
    expect(roomTooSmall.check(room(1200, 1100), FULL_CHANGE)).toEqual([]);
    expect(roomTooSmall.check(room(1200, 1100, 200), FULL_CHANGE)).toHaveLength(
      1,
    );
  });
});
