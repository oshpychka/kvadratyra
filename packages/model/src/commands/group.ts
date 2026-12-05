import { updateActivePlan } from "../plan";
import type { Host } from "../schema/interior";
import type { Point2, Point3 } from "../schema/primitives";
import type { Plan } from "../schema/project";
import type { Command } from "./command";
import { removeItem, removeLight } from "./items";
import { removeOpening } from "./openings";
import { moveNodes } from "./wall-segments";
import { removeWall } from "./walls";

export type Group = {
  wallIds: string[];
  openingIds: string[];
  itemIds: string[];
  lightIds: string[];
};

export type GroupOrigin = {
  nodes: { id: string; at: Point2 }[];
  items: { id: string; at: Point3; rotation: number }[];
  lights: { id: string; at: Point3; rotation: number; points: Point3[] }[];
};

type Transform = (point: Point2) => Point2;

export const groupSize = (group: Group) =>
  group.wallIds.length +
  group.openingIds.length +
  group.itemIds.length +
  group.lightIds.length;

const riding = (host: Host, walls: Set<string>, items: Set<string>) =>
  (host.kind === "wall" && walls.has(host.wallId)) ||
  (host.kind === "item" && items.has(host.itemId));

const carriedItems = (plan: Plan, group: Group) => {
  const walls = new Set(group.wallIds);
  const items = new Set(group.itemIds.filter((id) => plan.items[id]));
  let grown = true;
  while (grown) {
    grown = false;
    for (const item of Object.values(plan.items)) {
      if (items.has(item.id) || !riding(item.host, walls, items)) continue;
      items.add(item.id);
      grown = true;
    }
  }
  return items;
};

export const groupOrigin = (plan: Plan, group: Group): GroupOrigin => {
  const walls = new Set(group.wallIds.filter((id) => plan.walls[id]));
  const items = carriedItems(plan, group);
  const lights = new Set(group.lightIds.filter((id) => plan.lights[id]));
  for (const light of Object.values(plan.lights))
    if (riding(light.host, walls, items)) lights.add(light.id);
  const nodeIds = new Set(
    [...walls].flatMap((id) => [
      plan.walls[id]!.startNodeId,
      plan.walls[id]!.endNodeId,
    ]),
  );
  return {
    nodes: [...nodeIds].map((id) => ({
      id,
      at: { x: plan.nodes[id]!.x, y: plan.nodes[id]!.y },
    })),
    items: [...items].map((id) => ({
      id,
      at: plan.items[id]!.position,
      rotation: plan.items[id]!.rotation,
    })),
    lights: [...lights].map((id) => ({
      id,
      at: plan.lights[id]!.position,
      rotation: plan.lights[id]!.rotation,
      points: plan.lights[id]!.points,
    })),
  };
};

const lifted = (point: Point3, transform: Transform): Point3 => ({
  ...transform(point),
  z: point.z,
});

const turned = (rotation: number, turn: number) =>
  (((rotation + turn) % 360) + 360) % 360;

const transformGroup = (
  origin: GroupOrigin,
  name: string,
  transform: Transform,
  turn: number,
): Command => ({
  name,
  run: (project) =>
    updateActivePlan(
      moveNodes(
        origin.nodes.map(({ id, at }) => ({ nodeId: id, to: transform(at) })),
      ).run(project),
      (plan) => {
        const items = { ...plan.items };
        for (const { id, at, rotation } of origin.items) {
          const item = items[id];
          if (!item) continue;
          items[id] = {
            ...item,
            position: lifted(at, transform),
            rotation: turned(rotation, turn),
          };
        }
        const lights = { ...plan.lights };
        for (const { id, at, rotation, points } of origin.lights) {
          const light = lights[id];
          if (!light) continue;
          lights[id] = {
            ...light,
            position: lifted(at, transform),
            rotation: turned(rotation, turn),
            points: points.map((point) => lifted(point, transform)),
          };
        }
        return { ...plan, items, lights };
      },
    ),
});

const rounded = (point: Point2): Point2 => ({
  x: Math.round(point.x),
  y: Math.round(point.y),
});

export const moveGroup = (origin: GroupOrigin, delta: Point2): Command =>
  transformGroup(
    origin,
    "moveGroup",
    (point) => rounded({ x: point.x + delta.x, y: point.y + delta.y }),
    0,
  );

const GRID = 10;

export const groupCenter = (origin: GroupOrigin): Point2 => {
  const points = [
    ...origin.nodes.map(({ at }) => at),
    ...origin.items.map(({ at }) => at),
    ...origin.lights.map(({ at }) => at),
  ];
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  return {
    x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2 / GRID) * GRID,
    y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2 / GRID) * GRID,
  };
};

export const rotateGroup = (
  origin: GroupOrigin,
  clockwise: boolean,
): Command => {
  const center = groupCenter(origin);
  const sign = clockwise ? 1 : -1;
  return transformGroup(
    origin,
    "rotateGroup",
    (point) =>
      rounded({
        x: center.x - sign * (point.y - center.y),
        y: center.y + sign * (point.x - center.x),
      }),
    sign * 90,
  );
};

export const removeGroup = (group: Group): Command => ({
  name: "removeGroup",
  run: (project) =>
    [
      ...group.openingIds.map((id) => removeOpening(id)),
      ...group.lightIds.map((id) => removeLight(id)),
      ...group.itemIds.map((id) => removeItem(id)),
      ...group.wallIds.map((id) => removeWall(id)),
    ].reduce((current, command) => command.run(current), project),
});
