import { describe, expect, it } from "vitest";
import { diffProjects } from "../changes";
import { createProject } from "../create-project";
import { activePlan, firstLevelId, updateActivePlan } from "../plan";
import { addWall, moveNode, removeWall, updateWall } from "./walls";

const setup = () => {
  const base = createProject({ name: "Квартира", variantName: "Варіант 1" });
  const levelId = firstLevelId(activePlan(base));
  const wall = {
    levelId,
    kind: "partition",
    loadBearing: false,
    structureMaterial: "drywall",
    thickness: 100,
    height: 2700,
  } as const;
  const first = addWall({
    ...wall,
    id: "w-1",
    start: { x: 0, y: 0 },
    end: { x: 3000, y: 0 },
  }).run(base);
  const joint = activePlan(first).walls["w-1"]!.endNodeId;
  const project = addWall({
    ...wall,
    id: "w-2",
    start: { nodeId: joint },
    end: { x: 3000, y: 2000 },
  }).run(first);
  return { project, joint };
};

describe("wall commands", () => {
  it("connects walls through a shared node", () => {
    const { project, joint } = setup();
    const plan = activePlan(project);
    expect(Object.keys(plan.nodes)).toHaveLength(3);
    expect(plan.walls["w-2"]?.startNodeId).toBe(joint);
  });

  it("moves a shared node for both walls", () => {
    const { project, joint } = setup();
    const moved = moveNode(joint, { x: 3200, y: 0 }).run(project);
    expect(activePlan(moved).nodes[joint]).toMatchObject({ x: 3200, y: 0 });
    const change = diffProjects(project, moved);
    expect([...(change.entities.nodes ?? [])]).toEqual([joint]);
    expect(change.entities.walls).toBeUndefined();
  });

  it("returns the same project when nothing moves", () => {
    const { project, joint } = setup();
    expect(moveNode(joint, { x: 3000, y: 0 }).run(project)).toBe(project);
  });

  it("removes openings and orphan nodes with the wall but keeps shared nodes", () => {
    const { project, joint } = setup();
    const withDoor = updateActivePlan(project, (plan) => ({
      ...plan,
      openings: {
        d: {
          id: "d",
          wallId: "w-1",
          catalogId: "door.swing",
          offset: 500,
          width: 800,
          height: 2000,
          sillHeight: 0,
          hinge: "left",
          swing: "inside",
          sillDepth: null,
          sashes: [],
        },
      },
    }));
    const plan = activePlan(removeWall("w-1").run(withDoor));
    expect(plan.walls["w-1"]).toBeUndefined();
    expect(plan.openings).toEqual({});
    expect(Object.keys(plan.nodes)).toHaveLength(2);
    expect(plan.nodes[joint]).toBeDefined();
  });

  it("updates wall properties", () => {
    const { project } = setup();
    const next = updateWall("w-1", { loadBearing: true }).run(project);
    expect(activePlan(next).walls["w-1"]?.loadBearing).toBe(true);
  });
});
