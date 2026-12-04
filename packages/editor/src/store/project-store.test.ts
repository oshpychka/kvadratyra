import { createBoxProject } from "@kvadratura/catalog";
import { activePlan, moveNode, setCeilingHeight } from "@kvadratura/model";
import { beforeEach, describe, expect, it } from "vitest";
import { selectProject, useProjectStore } from "./project-store";

const box = () =>
  createBoxProject({ projectName: "Коробка", variantName: "Варіант 1" });

describe("project store", () => {
  beforeEach(() => useProjectStore.getState().load(box()));

  it("runs commands with undo and redo", () => {
    const store = useProjectStore.getState();
    expect(store.run(setCeilingHeight(3000))).toBe(true);
    expect(
      selectProject(useProjectStore.getState())?.settings.ceilingHeight,
    ).toBe(3000);
    useProjectStore.getState().undo();
    expect(
      selectProject(useProjectStore.getState())?.settings.ceilingHeight,
    ).toBe(2700);
    useProjectStore.getState().redo();
    expect(
      selectProject(useProjectStore.getState())?.settings.ceilingHeight,
    ).toBe(3000);
  });

  it("refuses a change that breaks an error rule and explains why", () => {
    const project = selectProject(useProjectStore.getState())!;
    const wall = Object.values(activePlan(project).walls)[0]!;
    const start = activePlan(project).nodes[wall.startNodeId]!;
    const accepted = useProjectStore
      .getState()
      .run(moveNode(wall.endNodeId, { x: start.x + 10, y: start.y }));
    const state = useProjectStore.getState();
    expect(accepted).toBe(false);
    expect(selectProject(state)).toBe(project);
    expect(state.blocked.map((finding) => finding.ruleId)).toEqual([
      "wall.too-short",
    ]);
  });
});
