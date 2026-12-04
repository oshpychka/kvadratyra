import { createBoxProject } from "@kvadratura/catalog";
import {
  activePlan,
  addOpening,
  addWallSegment,
  createProject,
  firstLevelId,
  type Plan,
  type Project,
} from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { wallPieces } from "./wall-pieces";

const box = () =>
  createBoxProject({ projectName: "Квартира", variantName: "Варіант 1" });

const topWallId = (plan: Plan) =>
  Object.values(plan.walls).find(
    (wall) =>
      plan.nodes[wall.startNodeId]!.y === 0 &&
      plan.nodes[wall.endNodeId]!.y === 0,
  )!.id;

const withOpening = (project: Project, sillHeight: number, height: number) =>
  addOpening({
    catalogId: "window.double",
    wallId: topWallId(activePlan(project)),
    offset: 1000,
    width: 1300,
    height,
    sillHeight,
    hinge: "left",
    swing: "inside",
    sillDepth: null,
    sashes: [],
  }).run(project);

const piecesOfTop = (project: Project) => {
  const plan = activePlan(project);
  return wallPieces(plan).find(({ wall }) => wall.id === topWallId(plan))!
    .pieces;
};

describe("wallPieces", () => {
  it("cuts a window into side, sill and lintel pieces", () => {
    const pieces = piecesOfTop(withOpening(box(), 850, 1400));
    expect(pieces).toHaveLength(4);
    const heights = pieces.map((piece) => piece.size[1]).sort();
    expect(heights).toEqual([0.45, 0.85, 2.7, 2.7]);
  });

  it("leaves no sill under a door", () => {
    expect(piecesOfTop(withOpening(box(), 0, 2000))).toHaveLength(3);
  });

  it("extends a wall into the corner by half of the joining wall", () => {
    const [piece] = piecesOfTop(box());
    const plan = activePlan(box());
    const top = plan.walls[topWallId(plan)]!;
    const start = plan.nodes[top.startNodeId]!;
    const end = plan.nodes[top.endNodeId]!;
    const length = Math.abs(end.x - start.x);
    expect(piece!.size[0]).toBeCloseTo((length + top.thickness) / 1000);
  });

  it("keeps a free wall at its drawn length", () => {
    const base = createProject({ name: "Квартира", variantName: "Варіант 1" });
    const project = addWallSegment(
      firstLevelId(activePlan(base)),
      { x: 0, y: 0 },
      { x: 3000, y: 0 },
      {
        kind: "partition",
        loadBearing: false,
        structureMaterial: "drywall",
        thickness: 100,
        height: 2700,
      },
    ).run(base);
    const [piece] = wallPieces(activePlan(project))[0]!.pieces;
    expect(piece!.size[0]).toBeCloseTo(3);
  });
});
