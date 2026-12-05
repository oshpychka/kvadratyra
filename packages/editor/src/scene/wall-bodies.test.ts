import { createBoxProject } from "@kvadratura/catalog";
import {
  activePlan,
  addOpening,
  addWallSegment,
  createProject,
  firstLevelId,
  type Opening,
  type Plan,
  type WallProps,
} from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { wallBodies, wallParts } from "./wall-bodies";

const box = () =>
  createBoxProject({ projectName: "Квартира", variantName: "Варіант 1" });

const partition: WallProps = {
  kind: "partition",
  loadBearing: false,
  structureMaterial: "drywall",
  thickness: 100,
  height: 2700,
};

const topWallId = (plan: Plan) =>
  Object.values(plan.walls).find(
    (wall) =>
      plan.nodes[wall.startNodeId]!.y === 0 &&
      plan.nodes[wall.endNodeId]!.y === 0,
  )!.id;

const opening = (sillHeight: number, height: number, width = 1300) =>
  ({
    id: "opening",
    catalogId: "window.double",
    wallId: "wall",
    offset: 1000,
    width,
    height,
    sillHeight,
    hinge: "left",
    swing: "inside",
    sillDepth: null,
    sashes: [],
  }) as Opening;

describe("wallParts", () => {
  it("cuts a window as a hole in one solid", () => {
    const parts = wallParts(0, 4000, 2700, [opening(850, 1400)]);
    expect(parts).toHaveLength(1);
    expect(parts[0]!.outline).toHaveLength(4);
    expect(parts[0]!.holes).toEqual([
      [
        { x: 1000, y: 850 },
        { x: 2300, y: 850 },
        { x: 2300, y: 2250 },
        { x: 1000, y: 2250 },
      ],
    ]);
  });

  it("notches a door from the floor", () => {
    const [part] = wallParts(0, 4000, 2700, [opening(0, 2000, 900)]);
    expect(part!.holes).toEqual([]);
    expect(part!.outline.map(({ x, y }) => [x, y])).toEqual([
      [0, 0],
      [1000, 0],
      [1000, 2000],
      [1900, 2000],
      [1900, 0],
      [4000, 0],
      [4000, 2700],
      [0, 2700],
    ]);
  });

  it("splits the wall at a full height opening", () => {
    expect(wallParts(0, 4000, 2700, [opening(0, 2700, 900)])).toHaveLength(2);
  });
});

describe("wallBodies", () => {
  it("mitres every corner of the box", () => {
    const plan = activePlan(box());
    const spans = wallBodies(plan).map(({ parts }) => {
      const xs = parts[0]!.outline.map((point) => point.x);
      return Math.max(...xs) - Math.min(...xs);
    });
    const perimeter = Object.values(plan.walls).reduce((sum, wall) => {
      const start = plan.nodes[wall.startNodeId]!;
      const end = plan.nodes[wall.endNodeId]!;
      return sum + Math.hypot(end.x - start.x, end.y - start.y);
    }, 0);
    expect(spans.reduce((sum, span) => sum + span, 0)).toBeCloseTo(perimeter);
    for (const { wall, cuts } of wallBodies(plan)) {
      expect(cuts).toHaveLength(2);
      for (const cut of cuts)
        expect(Math.abs(cut.left - cut.right)).toBeCloseTo(wall.thickness);
    }
  });

  it("keeps a free wall at its drawn length", () => {
    const base = createProject({ name: "Квартира", variantName: "Варіант 1" });
    const project = addWallSegment(
      firstLevelId(activePlan(base)),
      { x: 0, y: 0 },
      { x: 3000, y: 0 },
      partition,
    ).run(base);
    const outline = wallBodies(activePlan(project))[0]!.parts[0]!.outline;
    expect(Math.max(...outline.map((point) => point.x))).toBe(3000);
    expect(Math.min(...outline.map((point) => point.x))).toBe(0);
  });

  it("stops a wall that meets a through wall at its face", () => {
    const base = createProject({ name: "Квартира", variantName: "Варіант 1" });
    const level = firstLevelId(activePlan(base));
    const line = addWallSegment(
      level,
      { x: 0, y: 0 },
      { x: 4000, y: 0 },
      { ...partition, thickness: 400 },
    ).run(base);
    const project = addWallSegment(
      level,
      { x: 2000, y: 0 },
      { x: 2000, y: 2000 },
      partition,
    ).run(line);
    const plan = activePlan(project);
    const stem = wallBodies(plan).find(({ wall }) => wall.thickness === 100)!;
    const outline = stem.parts[0]!.outline.map((point) => point.x);
    expect(Math.min(...outline)).toBe(199);
  });

  it("cuts an opening placed on the wall", () => {
    const project = box();
    const plan = activePlan(project);
    const withWindow = addOpening({
      ...opening(850, 1400),
      wallId: topWallId(plan),
    }).run(project);
    const body = wallBodies(activePlan(withWindow)).find(
      ({ wall }) => wall.id === topWallId(plan),
    )!;
    expect(body.parts[0]!.holes).toHaveLength(1);
  });
});
