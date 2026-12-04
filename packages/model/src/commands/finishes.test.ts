import { describe, expect, it } from "vitest";
import { createProject } from "../create-project";
import { createFinish } from "../defaults";
import { activePlan, firstLevelId } from "../plan";
import { roomShapes } from "../rooms";
import type { Point2 } from "../schema/primitives";
import type { Project } from "../schema/project";
import { roomOnSide } from "../wall-sides";
import { setRoomWallsFinish, setWallFinish } from "./finishes";
import { addWallSegment } from "./wall-segments";

const draw = (project: Project, from: Point2, to: Point2) =>
  addWallSegment(firstLevelId(activePlan(project)), from, to, {
    kind: "partition",
    loadBearing: false,
    structureMaterial: "drywall",
    thickness: 100,
    height: 2700,
  }).run(project);

const twoRooms = () => {
  const corners: Point2[] = [
    { x: 0, y: 0 },
    { x: 6000, y: 0 },
    { x: 6000, y: 3000 },
    { x: 0, y: 3000 },
  ];
  const box = corners.reduce(
    (project, corner, index) =>
      draw(project, corner, corners[(index + 1) % 4]!),
    createProject({ name: "Квартира", variantName: "Варіант 1" }),
  );
  return draw(box, { x: 3000, y: 0 }, { x: 3000, y: 3000 });
};

const finishedSides = (project: Project) =>
  Object.values(activePlan(project).walls).map(
    (wall) =>
      Number(Boolean(wall.finishLeft)) + Number(Boolean(wall.finishRight)),
  );

describe("finishes", () => {
  it("paints only the room-facing side of every room wall", () => {
    const project = twoRooms();
    const [first] = roomShapes(activePlan(project));
    const painted = setRoomWallsFinish(
      first!.room.id,
      createFinish("paint"),
    ).run(project);
    const sides = finishedSides(painted);
    expect(sides.filter((count) => count === 1)).toHaveLength(4);
    expect(Math.max(...sides)).toBe(1);
  });

  it("keeps the other room's side of a shared wall", () => {
    const project = twoRooms();
    const plan = activePlan(project);
    const [first, second] = roomShapes(plan);
    const shared = first!.room.wallIds.find((id) =>
      second!.room.wallIds.includes(id),
    )!;
    const painted = setRoomWallsFinish(
      second!.room.id,
      createFinish("wallpaper"),
    ).run(
      setRoomWallsFinish(first!.room.id, createFinish("paint")).run(project),
    );
    const wall = activePlan(painted).walls[shared]!;
    expect(
      [wall.finishLeft?.materialId, wall.finishRight?.materialId].sort(),
    ).toEqual(["paint", "wallpaper"]);
  });

  it("finishes one side of a single wall", () => {
    const project = twoRooms();
    const plan = activePlan(project);
    const wall = Object.values(plan.walls)[0]!;
    const painted = setWallFinish(wall.id, "left", createFinish("brick")).run(
      project,
    );
    const updated = activePlan(painted).walls[wall.id]!;
    expect(updated.finishLeft?.materialId).toBe("brick");
    expect(updated.finishRight).toBeNull();
    expect(roomOnSide(plan, wall, "left", roomShapes(plan)) === null).toBe(
      roomOnSide(plan, wall, "right", roomShapes(plan)) !== null,
    );
  });
});
