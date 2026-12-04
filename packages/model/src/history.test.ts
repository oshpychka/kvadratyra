import { describe, expect, it } from "vitest";
import { createProject } from "./create-project";
import { moveNode } from "./commands/walls";
import { renameProject, updateSettings } from "./commands/project";
import {
  beginTransaction,
  canRedo,
  canUndo,
  cancelTransaction,
  commitTransaction,
  createHistory,
  execute,
  HISTORY_LIMIT,
  redo,
  undo,
} from "./history";
import { addWall } from "./commands/walls";
import { activePlan, firstLevelId } from "./plan";

const project = () =>
  createProject({ name: "Квартира", variantName: "Варіант 1" });

const withWall = () => {
  const base = project();
  const levelId = firstLevelId(activePlan(base));
  const command = addWall({
    id: "w-1",
    levelId,
    kind: "partition",
    loadBearing: false,
    structureMaterial: "drywall",
    thickness: 100,
    height: 2700,
    start: { x: 0, y: 0 },
    end: { x: 3000, y: 0 },
  });
  return createHistory(command.run(base));
};

describe("history", () => {
  it("undoes and redoes a command", () => {
    let history = createHistory(project());
    history = execute(history, renameProject("Дача"));
    expect(history.present.name).toBe("Дача");
    history = undo(history);
    expect(history.present.name).toBe("Квартира");
    expect(canRedo(history)).toBe(true);
    history = redo(history);
    expect(history.present.name).toBe("Дача");
  });

  it("skips commands that change nothing", () => {
    const history = createHistory(project());
    const next = execute(history, updateSettings({ ceilingHeight: 2700 }));
    expect(next).toBe(history);
    expect(canUndo(next)).toBe(false);
  });

  it("keeps at most the last hundred steps", () => {
    let history = createHistory(project());
    for (let step = 1; step <= HISTORY_LIMIT + 20; step += 1) {
      history = execute(
        history,
        updateSettings({ ceilingHeight: 2000 + step }),
      );
    }
    expect(history.past).toHaveLength(HISTORY_LIMIT);
    expect(history.past[0]?.settings.ceilingHeight).toBe(2020);
  });

  it("clears redo after a new command", () => {
    let history = execute(createHistory(project()), renameProject("А"));
    history = execute(undo(history), renameProject("Б"));
    expect(canRedo(history)).toBe(false);
  });

  it("records a whole drag as one step", () => {
    const start = withWall();
    const nodeId = activePlan(start.present).walls["w-1"]!.endNodeId;
    let history = beginTransaction(start);
    for (const x of [3100, 3200, 3350])
      history = execute(history, moveNode(nodeId, { x, y: 0 }));
    history = commitTransaction(history);
    expect(history.past).toHaveLength(1);
    expect(activePlan(history.present).nodes[nodeId]?.x).toBe(3350);
    history = undo(history);
    expect(activePlan(history.present).nodes[nodeId]?.x).toBe(3000);
  });

  it("restores the start when a drag is cancelled", () => {
    const start = withWall();
    const nodeId = activePlan(start.present).walls["w-1"]!.endNodeId;
    let history = execute(
      beginTransaction(start),
      moveNode(nodeId, { x: 5000, y: 0 }),
    );
    history = cancelTransaction(history);
    expect(history.present).toBe(start.present);
    expect(canUndo(history)).toBe(false);
  });
});
