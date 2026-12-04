import {
  activePlan,
  addWallSegment,
  createFinish,
  createProject,
  firstLevelId,
  FULL_CHANGE,
  roomShapes,
  setWallFinish,
  updateRoom,
  type Point2,
  type Project,
} from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { finishWrongSurface } from "./finish-wrong-surface";
import { floorWoodInWetRoom } from "./floor-wood-in-wet-room";

const room = () => {
  const corners: Point2[] = [
    { x: 0, y: 0 },
    { x: 3000, y: 0 },
    { x: 3000, y: 2000 },
    { x: 0, y: 2000 },
  ];
  return corners.reduce(
    (project, corner, index) =>
      addWallSegment(
        firstLevelId(activePlan(project)),
        corner,
        corners[(index + 1) % 4]!,
        {
          kind: "partition",
          loadBearing: false,
          structureMaterial: "drywall",
          thickness: 100,
          height: 2700,
        },
      ).run(project),
    createProject({ name: "Квартира", variantName: "Варіант 1" }),
  );
};

const roomId = (project: Project) =>
  roomShapes(activePlan(project))[0]!.room.id;
const firstWallId = (project: Project) =>
  Object.keys(activePlan(project).walls)[0]!;

const count = (rule: typeof finishWrongSurface, project: Project) =>
  rule.check(project, FULL_CHANGE).length;

describe("finish.wrong-surface", () => {
  it("fires for laminate on a wall", () => {
    const project = room();
    const placed = setWallFinish(
      firstWallId(project),
      "left",
      createFinish("laminate"),
    ).run(project);
    expect(count(finishWrongSurface, placed)).toBe(1);
  });
  it("fires for wallpaper on the floor", () => {
    const project = room();
    const placed = updateRoom(roomId(project), {
      floorFinish: createFinish("wallpaper"),
    }).run(project);
    expect(count(finishWrongSurface, placed)).toBe(1);
  });
  it("accepts paint on a wall and tile on the floor", () => {
    const project = room();
    const painted = setWallFinish(
      firstWallId(project),
      "left",
      createFinish("paint"),
    ).run(project);
    const tiled = updateRoom(roomId(painted), {
      floorFinish: createFinish("ceramicTile"),
    }).run(painted);
    expect(count(finishWrongSurface, tiled)).toBe(0);
  });
});

describe("floor.wood-in-wet-room", () => {
  const bathroom = (materialId: string | null) => {
    const project = room();
    return updateRoom(roomId(project), {
      type: "bathroom",
      floorFinish: materialId ? createFinish(materialId) : null,
    }).run(project);
  };
  it("warns about laminate in a bathroom", () => {
    expect(count(floorWoodInWetRoom, bathroom("laminate"))).toBe(1);
  });
  it("accepts porcelain stoneware in a bathroom", () => {
    expect(count(floorWoodInWetRoom, bathroom("porcelainStoneware"))).toBe(0);
  });
  it("accepts parquet in a living room", () => {
    const project = room();
    const living = updateRoom(roomId(project), {
      type: "living",
      floorFinish: createFinish("parquet"),
    }).run(project);
    expect(count(floorWoodInWetRoom, living)).toBe(0);
  });
});
