import { createBoxProject } from "@kvadratura/catalog";
import { activePlan, addItem, addOpening, type Plan } from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { draftItem } from "../plan2d/new-entities";
import {
  BODY_RADIUS,
  blocked,
  EYE_HEIGHT,
  groundAt,
  headroomAt,
  HEAD_ROOM,
  moveBody,
  startSpot,
  walkObstacles,
} from "./walk-space";

const standing = { feet: 0, height: EYE_HEIGHT + HEAD_ROOM };

const box = () =>
  createBoxProject({ projectName: "Квартира", variantName: "Варіант 1" });

const bounds = (plan: Plan) => {
  const nodes = Object.values(plan.nodes);
  return {
    left: Math.min(...nodes.map((node) => node.x)),
    right: Math.max(...nodes.map((node) => node.x)),
    top: Math.min(...nodes.map((node) => node.y)),
    bottom: Math.max(...nodes.map((node) => node.y)),
  };
};

describe("walking", () => {
  it("stops at a wall and slides along it", () => {
    const plan = activePlan(box());
    const { top } = bounds(plan);
    const obstacles = walkObstacles(plan);
    const from = { x: 2000, y: top + 600 };
    const next = moveBody(obstacles, from, { x: 100, y: -600 }, standing);
    expect(next).toEqual({ x: 2100, y: from.y });
  });

  it("walks through a door but not through a window", () => {
    const project = box();
    const plan = activePlan(project);
    const { top } = bounds(plan);
    const wall = Object.values(plan.walls).find(
      (candidate) =>
        plan.nodes[candidate.startNodeId]!.y === top &&
        plan.nodes[candidate.endNodeId]!.y === top,
    )!;
    const start = plan.nodes[wall.startNodeId]!;
    const end = plan.nodes[wall.endNodeId]!;
    const withDoor = activePlan(
      addOpening({
        wallId: wall.id,
        catalogId: "door.swing",
        offset: 1000,
        width: 800,
        height: 2000,
        sillHeight: 0,
        hinge: "left",
        swing: "inside",
        sillDepth: null,
        sashes: [],
      }).run(project),
    );
    const x = start.x + Math.sign(end.x - start.x) * 1400;
    const point = { x, y: top };
    expect(blocked(walkObstacles(withDoor), point, standing)).toBe(false);
    expect(blocked(walkObstacles(plan), point, standing)).toBe(true);
  });

  it("is blocked by a wardrobe but steps over a rug", () => {
    const project = box();
    const plan = activePlan(project);
    const wardrobe = draftItem(plan, "wardrobe", { x: 2000, y: 2500 })!;
    const rug = draftItem(plan, "rug", { x: 1200, y: 3800 })!;
    const furnished = activePlan(
      addItem({ ...rug, id: "rug" }).run(
        addItem({ ...wardrobe, id: "wardrobe" }).run(project),
      ),
    );
    const obstacles = walkObstacles(furnished);
    expect(
      blocked(
        obstacles,
        { x: wardrobe.position.x, y: wardrobe.position.y },
        standing,
      ),
    ).toBe(true);
    expect(blocked(obstacles, { x: 1200, y: 3800 }, standing)).toBe(false);
  });

  it("climbs a low step and stands on it", () => {
    const step = {
      polygon: [
        { x: 0, y: 0 },
        { x: 1000, y: 0 },
        { x: 1000, y: 1000 },
        { x: 0, y: 1000 },
      ],
      bottom: 0,
      top: 150,
    };
    expect(blocked([step], { x: 500, y: 500 }, standing)).toBe(false);
    expect(groundAt([step], { x: 500, y: 500 }, 0)).toBe(150);
    expect(groundAt([{ ...step, top: 450 }], { x: 500, y: 500 }, 0)).toBe(0);
  });

  it("ducks under a low lintel", () => {
    const lintel = {
      polygon: [
        { x: 0, y: 0 },
        { x: 1000, y: 0 },
        { x: 1000, y: 100 },
        { x: 0, y: 100 },
      ],
      bottom: 1600,
      top: 2700,
    };
    expect(headroomAt([lintel], { x: 500, y: 50 }, 0)).toBe(1600);
    expect(headroomAt([lintel], { x: 500, y: 900 }, 0)).toBe(Infinity);
  });

  it("starts in the largest room clear of furniture", () => {
    const plan = activePlan(box());
    const spot = startSpot(plan, walkObstacles(plan));
    const { left, right, top, bottom } = bounds(plan);
    expect(spot.point.x).toBeGreaterThan(left + BODY_RADIUS);
    expect(spot.point.x).toBeLessThan(right - BODY_RADIUS);
    expect(spot.point.y).toBeGreaterThan(top + BODY_RADIUS);
    expect(spot.point.y).toBeLessThan(bottom - BODY_RADIUS);
  });
});
