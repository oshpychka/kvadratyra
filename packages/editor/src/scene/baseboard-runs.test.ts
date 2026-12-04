import { createBoxProject } from "@kvadratura/catalog";
import {
  activePlan,
  addOpening,
  openingFrame,
  roomShapes,
  type Plan,
} from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { baseboardRuns } from "./baseboard-runs";

const box = () =>
  createBoxProject({ projectName: "Квартира", variantName: "Варіант 1" });

const topWallId = (plan: Plan) =>
  Object.values(plan.walls).find(
    (wall) =>
      plan.nodes[wall.startNodeId]!.y === 0 &&
      plan.nodes[wall.endNodeId]!.y === 0,
  )!.id;

const runsOf = (plan: Plan) => {
  const doors = Object.values(plan.openings).flatMap((opening) => {
    const frame = openingFrame(plan, opening);
    return frame && opening.sillHeight === 0 ? [frame] : [];
  });
  return baseboardRuns(roomShapes(plan)[0]!.floor, doors);
};

const withOpening = (catalogId: string, sillHeight: number) => {
  const project = box();
  return activePlan(
    addOpening({
      catalogId,
      wallId: topWallId(activePlan(project)),
      offset: 1500,
      width: 900,
      height: 2050,
      sillHeight,
      hinge: "left",
      swing: "inside",
      sillDepth: null,
      sashes: [],
    }).run(project),
  );
};

describe("baseboardRuns", () => {
  it("runs along every wall of a closed room", () => {
    expect(runsOf(activePlan(box()))).toHaveLength(4);
  });

  it("breaks at a door", () => {
    const runs = runsOf(withOpening("door.entrance", 0));
    expect(runs).toHaveLength(5);
    const total = runs.reduce(
      (sum, run) =>
        sum + Math.hypot(run.to.x - run.from.x, run.to.y - run.from.y),
      0,
    );
    const full = runsOf(activePlan(box())).reduce(
      (sum, run) =>
        sum + Math.hypot(run.to.x - run.from.x, run.to.y - run.from.y),
      0,
    );
    expect(full - total).toBeCloseTo(900);
  });

  it("runs under a window", () => {
    expect(runsOf(withOpening("window.double", 850))).toHaveLength(4);
  });
});
