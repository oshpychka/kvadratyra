import { createBoxProject } from "@kvadratura/catalog";
import {
  activePlan,
  addWallSegment,
  firstLevelId,
  setCeilingHeight,
  type Project,
} from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { newWallProps } from "./new-entities";

const boxProject = () =>
  createBoxProject({ projectName: "Квартира", variantName: "Варіант 1" });

const exteriorCorner = (project: Project) => {
  const plan = activePlan(project);
  const wall = Object.values(plan.walls).find(
    (each) => each.kind === "exterior",
  )!;
  return plan.nodes[wall.startNodeId]!;
};

describe("new wall props", () => {
  it("draws an interior wall from the corner of an exterior wall", () => {
    const project = boxProject();
    const plan = activePlan(project);
    const corner = exteriorCorner(project);
    const next = addWallSegment(
      firstLevelId(plan),
      { nodeId: corner.id },
      { x: corner.x + 1500, y: corner.y + 1500 },
      newWallProps("partition", project.settings),
    ).run(project);
    const added = Object.values(activePlan(next).walls).filter(
      (wall) => !plan.walls[wall.id],
    );
    expect(added.length).toBeGreaterThan(0);
    expect(added.every((wall) => wall.kind === "partition")).toBe(true);
    expect(added.every((wall) => !wall.loadBearing)).toBe(true);
  });

  it("keeps the kind the user picked", () => {
    const project = boxProject();
    expect(newWallProps("loadBearing", project.settings)).toMatchObject({
      kind: "loadBearing",
      loadBearing: true,
    });
  });

  it("takes the height from the ceiling", () => {
    const project = setCeilingHeight(2950).run(boxProject());
    expect(newWallProps("partition", project.settings).height).toBe(2950);
  });
});
