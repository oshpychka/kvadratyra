import { describe, expect, it } from "vitest";
import { createProject } from "../create-project";
import { activePlan, firstLevelId } from "../plan";
import {
  dismissFinding,
  restoreFinding,
  muteRule,
  setCeilingHeight,
  unmuteRule,
} from "./project";
import { addWall } from "./walls";

const projectWithWalls = () => {
  const base = createProject({ name: "Квартира", variantName: "Варіант 1" });
  const levelId = firstLevelId(activePlan(base));
  const wall = {
    levelId,
    kind: "partition",
    loadBearing: false,
    structureMaterial: "drywall",
    thickness: 100,
  } as const;
  const first = addWall({
    ...wall,
    id: "regular",
    height: 2700,
    start: { x: 0, y: 0 },
    end: { x: 3000, y: 0 },
  }).run(base);
  return addWall({
    ...wall,
    id: "low",
    height: 1200,
    start: { x: 0, y: 1000 },
    end: { x: 3000, y: 1000 },
  }).run(first);
};

describe("project commands", () => {
  it("raises the ceiling together with walls that follow it", () => {
    const next = setCeilingHeight(3000).run(projectWithWalls());
    const walls = activePlan(next).walls;
    expect(next.settings.ceilingHeight).toBe(3000);
    expect(walls.regular?.height).toBe(3000);
    expect(walls.low?.height).toBe(1200);
  });

  it("dismisses findings and mutes rules once", () => {
    const project = projectWithWalls();
    const dismissed = dismissFinding("a").run(dismissFinding("a").run(project));
    expect(dismissed.dismissals.findings).toEqual(["a"]);
    expect(restoreFinding("a").run(dismissed).dismissals.findings).toEqual([]);
    expect(restoreFinding("b").run(dismissed)).toBe(dismissed);
    const muted = muteRule("door.near-corner").run(project);
    expect(muted.dismissals.rules).toEqual(["door.near-corner"]);
    expect(unmuteRule("door.near-corner").run(muted).dismissals.rules).toEqual(
      [],
    );
  });
});
