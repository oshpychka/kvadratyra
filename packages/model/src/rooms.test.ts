import { describe, expect, it } from "vitest";
import { addWallSegment, type WallProps } from "./commands/wall-segments";
import { removeWall } from "./commands/walls";
import { updateRoom } from "./commands/rooms";
import { moveNodes } from "./commands/wall-segments";
import { createProject } from "./create-project";
import { activePlan, firstLevelId } from "./plan";
import { roomShapes } from "./rooms";
import type { Point2 } from "./schema/primitives";
import type { Project } from "./schema/project";

const props: WallProps = {
  kind: "partition",
  loadBearing: false,
  structureMaterial: "drywall",
  thickness: 100,
  height: 2700,
};

const draw = (project: Project, from: Point2, to: Point2) =>
  addWallSegment(firstLevelId(activePlan(project)), from, to, props).run(
    project,
  );

const box = () => {
  const corners: Point2[] = [
    { x: 0, y: 0 },
    { x: 4000, y: 0 },
    { x: 4000, y: 3000 },
    { x: 0, y: 3000 },
  ];
  return corners.reduce(
    (project, corner, index) =>
      draw(project, corner, corners[(index + 1) % 4]!),
    createProject({ name: "Квартира", variantName: "Варіант 1" }),
  );
};

const rooms = (project: Project) => Object.values(activePlan(project).rooms);

describe("rooms", () => {
  it("appears when walls close a loop, with net floor area", () => {
    const project = box();
    expect(rooms(project)).toHaveLength(1);
    const [shape] = roomShapes(activePlan(project));
    expect(shape?.area).toBe(3900 * 2900);
  });

  it("splits in two and keeps the type on both halves", () => {
    let project = box();
    const roomId = rooms(project)[0]!.id;
    project = updateRoom(roomId, { type: "kitchen" }).run(project);
    project = draw(project, { x: 2000, y: 0 }, { x: 2000, y: 3000 });
    const split = rooms(project);
    expect(split).toHaveLength(2);
    expect(split.map((room) => room.id)).toContain(roomId);
    expect(split.every((room) => room.type === "kitchen")).toBe(true);
  });

  it("merges back when the dividing wall is removed", () => {
    let project = draw(box(), { x: 2000, y: 0 }, { x: 2000, y: 3000 });
    const divider = Object.values(activePlan(project).walls).find((wall) => {
      const start = activePlan(project).nodes[wall.startNodeId]!;
      const end = activePlan(project).nodes[wall.endNodeId]!;
      return start.x === 2000 && end.x === 2000;
    })!;
    project = removeWall(divider.id).run(project);
    expect(rooms(project)).toHaveLength(1);
  });

  it("keeps identity and type while corners move", () => {
    let project = box();
    const roomId = rooms(project)[0]!.id;
    project = updateRoom(roomId, { type: "bedroom" }).run(project);
    const corner = Object.values(activePlan(project).nodes).find(
      (node) => node.x === 4000 && node.y === 0,
    )!;
    project = moveNodes([{ nodeId: corner.id, to: { x: 4500, y: 0 } }]).run(
      project,
    );
    expect(rooms(project)).toEqual([
      expect.objectContaining({ id: roomId, type: "bedroom" }),
    ]);
  });
});
