import { findFurnitureType, type FurnitureType } from "@kvadratura/catalog";
import { add, scale, type Vec } from "@kvadratura/geometry";
import {
  itemAxes,
  rectangleAround,
  wallOutline,
  type ChangeSet,
  type Item,
  type Plan,
} from "@kvadratura/model";

export type PlacedItem = { item: Item; type: FurnitureType };

export const placedItems = (plan: Plan): PlacedItem[] =>
  Object.values(plan.items).flatMap((item) => {
    const type = findFurnitureType(item.catalogId);
    return type ? [{ item, type }] : [];
  });

export const solidItems = (plan: Plan) =>
  placedItems(plan).filter(({ type }) => type.role !== "rug");

export const isItemTouched = (item: Item, change: ChangeSet) =>
  change.all ||
  change.settings ||
  Boolean(change.entities.items?.has(item.id)) ||
  Boolean(change.entities.walls?.size) ||
  Boolean(change.entities.nodes?.size) ||
  Boolean(change.entities.openings?.size);

export const verticalOverlap = (a: Item, b: Item) =>
  Math.min(a.position.z + a.size.height, b.position.z + b.size.height) -
    Math.max(a.position.z, b.position.z) >
  0;

const hostChain = (plan: Plan, item: Item) => {
  const chain: string[] = [];
  let host = item.host;
  for (let depth = 0; depth < 8 && host.kind === "item"; depth += 1) {
    chain.push(host.itemId);
    host = plan.items[host.itemId]?.host ?? { kind: "floor" };
  }
  return chain;
};

export const related = (plan: Plan, a: Item, b: Item) =>
  hostChain(plan, a).includes(b.id) || hostChain(plan, b).includes(a.id);

export const centerOf = (item: Item): Vec => ({
  x: Math.round(item.position.x),
  y: Math.round(item.position.y),
});

export const frontZone = (item: Item, reach: number) =>
  rectangleAround(
    add(
      item.position,
      scale(itemAxes(item.rotation).front, item.size.depth / 2 + reach / 2),
    ),
    item.size.width,
    reach,
    item.rotation,
  );

export const wallShapes = (plan: Plan) =>
  Object.values(plan.walls).flatMap((wall) => {
    const outline = wallOutline(plan, wall);
    return outline ? [{ wall, outline }] : [];
  });
