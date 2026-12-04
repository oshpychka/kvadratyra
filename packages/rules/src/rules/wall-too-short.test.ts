import {
  activePlan,
  addWall,
  createProject,
  diffProjects,
  firstLevelId,
  FULL_CHANGE,
  moveNode,
  type Project,
} from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { wallTooShort } from "./wall-too-short";

const projectWithWall = (length: number): Project => {
  const base = createProject({ name: "Квартира", variantName: "Варіант 1" });
  return addWall({
    id: "w-1",
    levelId: firstLevelId(activePlan(base)),
    kind: "partition",
    loadBearing: false,
    structureMaterial: "drywall",
    thickness: 100,
    height: 2700,
    start: { x: 0, y: 0 },
    end: { x: length, y: 0 },
  }).run(base);
};

describe("wall.too-short", () => {
  it("fires for a wall shorter than 5 cm", () => {
    const findings = wallTooShort.check(projectWithWall(30), FULL_CHANGE);
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      level: "error",
      entityIds: ["w-1"],
      at: { x: 15, y: 0 },
    });
  });

  it("stays quiet for a normal wall", () => {
    expect(wallTooShort.check(projectWithWall(3000), FULL_CHANGE)).toEqual([]);
  });

  it("allows a wall of exactly 5 cm", () => {
    expect(wallTooShort.check(projectWithWall(50), FULL_CHANGE)).toEqual([]);
    expect(wallTooShort.check(projectWithWall(49), FULL_CHANGE)).toHaveLength(
      1,
    );
  });

  it("checks walls whose node moved", () => {
    const project = projectWithWall(3000);
    const nodeId = activePlan(project).walls["w-1"]!.endNodeId;
    const moved = moveNode(nodeId, { x: 20, y: 0 }).run(project);
    expect(
      wallTooShort.check(moved, diffProjects(project, moved)),
    ).toHaveLength(1);
  });
});
