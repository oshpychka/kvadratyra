import { apartmentTemplates, createFromTemplate } from "@kvadratura/catalog";
import { containsPoint, type Vec } from "@kvadratura/geometry";
import { activePlan, roomShapes, type Plan } from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { createDemoProject } from "../demo/demo-project";
import { blocked, walkObstacles } from "../walk/walk-space";
import { autoShots } from "./auto-shots";
import { roomOrder } from "./room-order";

const names = { projectName: "Квартира", variantName: "Варіант 1" };

const roomOf = (plan: Plan, point: Vec) =>
  roomShapes(plan).find(({ floor }) => containsPoint(floor, point))?.room.id;

describe("room order", () => {
  it("starts at the front door and reaches every room", () => {
    const plan = activePlan(createDemoProject(names));
    const order = roomOrder(plan);
    expect(order[0]?.door).not.toBeNull();
    expect(order.map(({ room }) => room.id).sort()).toEqual(
      roomShapes(plan)
        .map(({ room }) => room.id)
        .sort(),
    );
  });

  it("is empty without rooms", () => {
    const plan = activePlan(createDemoProject(names));
    expect(roomOrder({ ...plan, rooms: {} })).toEqual([]);
  });
});

describe("automatic shots", () => {
  it("films every room of every template", () => {
    for (const template of apartmentTemplates) {
      const plan = activePlan(createFromTemplate(template, names));
      expect(autoShots(plan), template.id).toHaveLength(
        roomShapes(plan).length,
      );
    }
  });

  it("keeps the camera clear of tall furniture and walls", () => {
    const plan = activePlan(createDemoProject(names));
    const obstacles = walkObstacles(plan);
    const body = { feet: 1300, height: 600 };
    for (const shot of autoShots(plan)) {
      expect(blocked(obstacles, shot.to, body)).toBe(false);
    }
  });

  it("shoots each big room from inside it towards its middle", () => {
    const plan = activePlan(createDemoProject(names));
    const inside = autoShots(plan).filter(
      (shot) =>
        roomOf(plan, shot.from) &&
        roomOf(plan, shot.from) === roomOf(plan, shot.to),
    );
    expect(inside.length).toBeGreaterThanOrEqual(3);
    for (const shot of inside)
      expect(
        Math.hypot(shot.look.x - shot.from.x, shot.look.y - shot.from.y),
      ).toBeGreaterThan(3000);
  });
});
