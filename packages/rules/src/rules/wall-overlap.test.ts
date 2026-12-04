import {
  activePlan,
  addWall,
  createProject,
  firstLevelId,
  FULL_CHANGE,
  type Point2,
  type Project,
} from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { wallOverlap } from "./wall-overlap";

const withWalls = (...segments: [Point2, Point2][]) => {
  const base = createProject({ name: "Квартира", variantName: "Варіант 1" });
  const levelId = firstLevelId(activePlan(base));
  return segments.reduce<Project>(
    (project, [start, end]) =>
      addWall({
        levelId,
        kind: "partition",
        loadBearing: false,
        structureMaterial: "drywall",
        thickness: 100,
        height: 2700,
        start,
        end,
      }).run(project),
    base,
  );
};

describe("wall.overlap", () => {
  it("fires when two walls lie on top of each other", () => {
    const project = withWalls(
      [
        { x: 0, y: 0 },
        { x: 3000, y: 0 },
      ],
      [
        { x: 2000, y: 0 },
        { x: 5000, y: 0 },
      ],
    );
    expect(wallOverlap.check(project, FULL_CHANGE)).toHaveLength(1);
  });

  it("stays quiet for walls that only meet at a corner", () => {
    const project = withWalls(
      [
        { x: 0, y: 0 },
        { x: 3000, y: 0 },
      ],
      [
        { x: 3000, y: 0 },
        { x: 6000, y: 0 },
      ],
    );
    expect(wallOverlap.check(project, FULL_CHANGE)).toEqual([]);
  });

  it("tolerates an overlap of one millimetre but not two", () => {
    const touching = withWalls(
      [
        { x: 0, y: 0 },
        { x: 3000, y: 0 },
      ],
      [
        { x: 2999, y: 0 },
        { x: 5000, y: 0 },
      ],
    );
    expect(wallOverlap.check(touching, FULL_CHANGE)).toEqual([]);
    const overlapping = withWalls(
      [
        { x: 0, y: 0 },
        { x: 3000, y: 0 },
      ],
      [
        { x: 2998, y: 0 },
        { x: 5000, y: 0 },
      ],
    );
    expect(wallOverlap.check(overlapping, FULL_CHANGE)).toHaveLength(1);
  });

  it("ignores parallel walls side by side", () => {
    const project = withWalls(
      [
        { x: 0, y: 0 },
        { x: 3000, y: 0 },
      ],
      [
        { x: 0, y: 200 },
        { x: 3000, y: 200 },
      ],
    );
    expect(wallOverlap.check(project, FULL_CHANGE)).toEqual([]);
  });
});

describe("wall.overlap scope", () => {
  it("skips pairs the change did not touch", () => {
    const project = withWalls(
      [
        { x: 0, y: 0 },
        { x: 3000, y: 0 },
      ],
      [
        { x: 2000, y: 0 },
        { x: 5000, y: 0 },
      ],
    );
    expect(
      wallOverlap.check(project, {
        all: false,
        settings: false,
        entities: { walls: new Set(["other"]) },
      }),
    ).toEqual([]);
  });
});
