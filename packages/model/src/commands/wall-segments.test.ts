import { describe, expect, it } from "vitest";
import { createProject } from "../create-project";
import { activePlan, firstLevelId } from "../plan";
import type { Project } from "../schema/project";
import {
  addWallSegment,
  moveNodes,
  setWallLength,
  type WallEnd,
  type WallProps,
} from "./wall-segments";

const props: WallProps = {
  kind: "partition",
  loadBearing: false,
  structureMaterial: "drywall",
  thickness: 100,
  height: 2700,
};

const base = () =>
  createProject({ name: "Квартира", variantName: "Варіант 1" });

const draw = (project: Project, from: WallEnd, to: WallEnd) =>
  addWallSegment(firstLevelId(activePlan(project)), from, to, props).run(
    project,
  );

const wallLengths = (project: Project) => {
  const plan = activePlan(project);
  return Object.values(plan.walls)
    .map((wall) => {
      const start = plan.nodes[wall.startNodeId]!;
      const end = plan.nodes[wall.endNodeId]!;
      return Math.round(Math.hypot(end.x - start.x, end.y - start.y));
    })
    .sort((a, b) => a - b);
};

describe("addWallSegment", () => {
  it("joins a wall that ends on the line of a new wall", () => {
    const stub = draw(base(), { x: 0, y: 1500 }, { x: 2000, y: 1500 });
    const project = draw(stub, { x: 2000, y: 0 }, { x: 2000, y: 3000 });
    expect(wallLengths(project)).toEqual([1500, 1500, 2000]);
    expect(Object.keys(activePlan(project).nodes)).toHaveLength(4);
  });

  it("joins an end that lands inside another wall's thickness", () => {
    const host = draw(base(), { x: 0, y: 0 }, { x: 0, y: 3000 });
    const project = draw(host, { x: 30, y: 1500 }, { x: 2000, y: 1500 });
    expect(wallLengths(project)).toEqual([1500, 1500, 2000]);
  });

  it("snaps an end inside a wall near its corner to the corner node", () => {
    const host = draw(base(), { x: 0, y: 0 }, { x: 0, y: 3000 });
    const project = draw(host, { x: 20, y: 40 }, { x: 2000, y: 40 });
    expect(wallLengths(project)).toEqual([2000, 3000]);
    expect(Object.keys(activePlan(project).nodes)).toHaveLength(3);
  });

  it("draws a free wall with two new nodes", () => {
    const project = draw(base(), { x: 0, y: 0 }, { x: 3000, y: 0 });
    expect(wallLengths(project)).toEqual([3000]);
    expect(Object.keys(activePlan(project).nodes)).toHaveLength(2);
  });

  it("reuses a node that is already there", () => {
    let project = draw(base(), { x: 0, y: 0 }, { x: 3000, y: 0 });
    project = draw(project, { x: 3000, y: 0 }, { x: 3000, y: 2000 });
    expect(Object.keys(activePlan(project).nodes)).toHaveLength(3);
  });

  it("makes a T junction when a wall ends on another wall", () => {
    let project = draw(base(), { x: 0, y: 0 }, { x: 4000, y: 0 });
    project = draw(project, { x: 1500, y: 2000 }, { x: 1500, y: 0 });
    expect(wallLengths(project)).toEqual([1500, 2000, 2500]);
    expect(Object.keys(activePlan(project).nodes)).toHaveLength(4);
  });

  it("makes an X junction when walls cross", () => {
    let project = draw(base(), { x: 0, y: 0 }, { x: 4000, y: 0 });
    project = draw(project, { x: 1000, y: -1000 }, { x: 1000, y: 1000 });
    expect(wallLengths(project)).toEqual([1000, 1000, 1000, 3000]);
    const plan = activePlan(project);
    const shared = Object.values(plan.nodes).find(
      (node) => node.x === 1000 && node.y === 0,
    );
    const touching = Object.values(plan.walls).filter(
      (wall) =>
        wall.startNodeId === shared?.id || wall.endNodeId === shared?.id,
    );
    expect(touching).toHaveLength(4);
  });

  it("ignores a zero length segment", () => {
    const project = base();
    expect(draw(project, { x: 10, y: 10 }, { x: 10, y: 10 })).toBe(project);
  });
});

describe("node and length edits", () => {
  it("sets an exact wall length by moving its end", () => {
    const project = draw(base(), { x: 0, y: 0 }, { x: 3000, y: 0 });
    const wallId = Object.keys(activePlan(project).walls)[0]!;
    expect(wallLengths(setWallLength(wallId, 3250).run(project))).toEqual([
      3250,
    ]);
  });

  it("moves several nodes in one step", () => {
    const project = draw(base(), { x: 0, y: 0 }, { x: 3000, y: 0 });
    const plan = activePlan(project);
    const wall = Object.values(plan.walls)[0]!;
    const moved = moveNodes([
      { nodeId: wall.startNodeId, to: { x: 0, y: 500 } },
      { nodeId: wall.endNodeId, to: { x: 3000, y: 500 } },
    ]).run(project);
    expect(
      Object.values(activePlan(moved).nodes).every((node) => node.y === 500),
    ).toBe(true);
  });
});
