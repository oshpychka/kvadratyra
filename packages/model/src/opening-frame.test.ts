import { describe, expect, it } from "vitest";
import { addWallSegment, type WallProps } from "./commands/wall-segments";
import { createProject } from "./create-project";
import { continuesStraight, junctionInset } from "./opening-frame";
import { activePlan, firstLevelId } from "./plan";
import type { Project } from "./schema/project";

const props: WallProps = {
  kind: "partition",
  loadBearing: false,
  structureMaterial: "drywall",
  thickness: 100,
  height: 2700,
};

const draw = (
  project: Project,
  from: { x: number; y: number },
  to: { x: number; y: number },
) =>
  addWallSegment(firstLevelId(activePlan(project)), from, to, props).run(
    project,
  );

const base = () =>
  createProject({ name: "Квартира", variantName: "Варіант 1" });

const wallAt = (project: Project, x: number) => {
  const plan = activePlan(project);
  return Object.values(plan.walls).find((wall) => {
    const start = plan.nodes[wall.startNodeId]!;
    const end = plan.nodes[wall.endNodeId]!;
    return (
      Math.min(start.x, end.x) <= x &&
      Math.max(start.x, end.x) >= x &&
      start.y === 0 &&
      end.y === 0
    );
  })!;
};

const nodeAt = (project: Project, x: number, y: number) =>
  Object.values(activePlan(project).nodes).find(
    (node) => node.x === x && node.y === y,
  )!.id;

describe("wall junctions", () => {
  it("does not treat a straight split as a corner", () => {
    const project = draw(
      draw(base(), { x: 0, y: 0 }, { x: 2000, y: 0 }),
      { x: 2000, y: 0 },
      { x: 4000, y: 0 },
    );
    const wall = wallAt(project, 1000);
    const node = nodeAt(project, 2000, 0);
    expect(junctionInset(activePlan(project), wall, node)).toBe(0);
    expect(continuesStraight(activePlan(project), wall, node)).toBe(true);
  });

  it("insets to the face of a wall that turns", () => {
    const project = draw(
      draw(base(), { x: 0, y: 0 }, { x: 2000, y: 0 }),
      { x: 2000, y: 0 },
      { x: 2000, y: 2000 },
    );
    const wall = wallAt(project, 1000);
    const node = nodeAt(project, 2000, 0);
    expect(junctionInset(activePlan(project), wall, node)).toBe(50);
    expect(continuesStraight(activePlan(project), wall, node)).toBe(false);
  });

  it("sees both the turn and the continuation at a T junction", () => {
    const line = draw(base(), { x: 0, y: 0 }, { x: 4000, y: 0 });
    const project = draw(line, { x: 2000, y: 0 }, { x: 2000, y: 2000 });
    const wall = wallAt(project, 1000);
    const node = nodeAt(project, 2000, 0);
    expect(junctionInset(activePlan(project), wall, node)).toBe(50);
    expect(continuesStraight(activePlan(project), wall, node)).toBe(true);
  });
});
