import { describe, expect, it } from "vitest";
import { addWallSegment, type WallProps } from "./commands/wall-segments";
import { createProject } from "./create-project";
import { activePlan, firstLevelId } from "./plan";
import type { Point2 } from "./schema/primitives";
import type { Plan } from "./schema/project";
import { jointedOutline, wallJoints } from "./wall-joints";

const props = (thickness: number): WallProps => ({
  kind: "partition",
  loadBearing: false,
  structureMaterial: "drywall",
  thickness,
  height: 2700,
});

const build = (segments: [Point2, Point2, number][]): Plan => {
  let project = createProject({ name: "Квартира", variantName: "Варіант 1" });
  const level = firstLevelId(activePlan(project));
  for (const [from, to, thickness] of segments)
    project = addWallSegment(level, from, to, props(thickness)).run(project);
  return activePlan(project);
};

const wallFrom = (plan: Plan, x: number, y: number) =>
  Object.values(plan.walls).find((wall) => {
    const start = plan.nodes[wall.startNodeId]!;
    return start.x === x && start.y === y;
  })!;

describe("wall joints", () => {
  it("leaves a free end square at its corner", () => {
    const plan = build([[{ x: 0, y: 0 }, { x: 1000, y: 0 }, 200]]);
    const joints = wallJoints(plan, Object.values(plan.walls)[0]!);
    expect(joints.start).toEqual({ left: 0, right: 0, kind: "free" });
  });

  it("mitres a right-angled corner", () => {
    const plan = build([
      [{ x: 0, y: 0 }, { x: 1000, y: 0 }, 200],
      [{ x: 1000, y: 0 }, { x: 1000, y: 1000 }, 200],
    ]);
    const end = wallJoints(plan, wallFrom(plan, 0, 0)).end;
    expect(end.kind).toBe("corner");
    expect(end.left).toBeCloseTo(-100);
    expect(end.right).toBeCloseTo(100);
  });

  it("stops a slanted wall flush with the wall it meets", () => {
    const plan = build([
      [{ x: 0, y: 0 }, { x: 2000, y: 0 }, 200],
      [{ x: 1000, y: 0 }, { x: 2000, y: 1000 }, 100],
    ]);
    const slanted = Object.values(plan.walls).find(
      (wall) => wall.thickness === 100,
    )!;
    const points = jointedOutline(plan, slanted)!;
    expect(points[0]!.y).toBeCloseTo(100);
    expect(points[4]!.y).toBeCloseTo(100);
    const run = Object.values(plan.walls).filter(
      (wall) => wall.thickness === 200,
    );
    expect(
      run.every((wall) => {
        const joints = wallJoints(plan, wall);
        return (
          joints.start.kind === "straight" || joints.end.kind === "straight"
        );
      }),
    ).toBe(true);
  });
});
