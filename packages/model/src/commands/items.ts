import { createId, updateActivePlan } from "../plan";
import type { Host, Item, Light } from "../schema/interior";
import type { Plan } from "../schema/project";
import type { Command } from "./command";

export type ItemDraft = Omit<Item, "id"> & { id?: string };

export type ItemPatch = Partial<Omit<Item, "id" | "levelId" | "catalogId">>;

export type LightDraft = Omit<Light, "id"> & { id?: string };

export type LightPatch = Partial<Omit<Light, "id" | "levelId" | "catalogId">>;

const FLOOR: Host = { kind: "floor" };

const hostExists = (plan: Plan, host: Host) =>
  host.kind === "item"
    ? Boolean(plan.items[host.itemId])
    : host.kind === "wall"
      ? Boolean(plan.walls[host.wallId])
      : true;

const isOn = (host: Host, itemId: string) =>
  host.kind === "item" && host.itemId === itemId;

const carried = (plan: Plan, itemId: string) =>
  Object.values(plan.items).filter((item) => isOn(item.host, itemId));

type Shift = (item: Item) => Item;

const shiftTree = (
  items: Plan["items"],
  plan: Plan,
  itemId: string,
  shift: Shift,
): Plan["items"] =>
  carried(plan, itemId).reduce(
    (next, child) =>
      shiftTree({ ...next, [child.id]: shift(child) }, plan, child.id, shift),
    items,
  );

const followHost = (before: Item, after: Item): Shift => {
  const turn = after.rotation - before.rotation;
  const radians = (turn * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const lift =
    after.position.z +
    after.size.height -
    before.position.z -
    before.size.height;
  return (child) => {
    const dx = child.position.x - before.position.x;
    const dy = child.position.y - before.position.y;
    return {
      ...child,
      rotation: (((child.rotation + turn) % 360) + 360) % 360,
      position: {
        x: Math.round(after.position.x + dx * cos - dy * sin),
        y: Math.round(after.position.y + dx * sin + dy * cos),
        z: child.position.z + lift,
      },
    };
  };
};

const dropToFloor = <T extends Item | Light>(entity: T): T => ({
  ...entity,
  host: FLOOR,
  position: { ...entity.position, z: 0 },
});

export const addItem = ({ id = createId(), ...draft }: ItemDraft): Command => ({
  name: "addItem",
  run: (project) =>
    updateActivePlan(project, (plan) =>
      hostExists(plan, draft.host)
        ? { ...plan, items: { ...plan.items, [id]: { id, ...draft } } }
        : plan,
    ),
});

export const updateItem = (id: string, patch: ItemPatch): Command => ({
  name: "updateItem",
  run: (project) =>
    updateActivePlan(project, (plan) => {
      const item = plan.items[id];
      if (!item) return plan;
      if (patch.host && (!hostExists(plan, patch.host) || isOn(patch.host, id)))
        return plan;
      const next = { ...item, ...patch };
      if (JSON.stringify(next) === JSON.stringify(item)) return plan;
      const items = shiftTree(
        { ...plan.items, [id]: next },
        plan,
        id,
        followHost(item, next),
      );
      return { ...plan, items };
    }),
});

export const removeItem = (id: string): Command => ({
  name: "removeItem",
  run: (project) =>
    updateActivePlan(project, (plan) => {
      if (!plan.items[id]) return plan;
      const items = Object.fromEntries(
        Object.entries(plan.items)
          .filter(([key]) => key !== id)
          .map(([key, item]) => [
            key,
            isOn(item.host, id) ? dropToFloor(item) : item,
          ]),
      );
      const lights = Object.fromEntries(
        Object.entries(plan.lights).map(([key, light]) => [
          key,
          isOn(light.host, id) ? dropToFloor(light) : light,
        ]),
      );
      return { ...plan, items, lights };
    }),
});

export const addLight = ({
  id = createId(),
  ...draft
}: LightDraft): Command => ({
  name: "addLight",
  run: (project) =>
    updateActivePlan(project, (plan) =>
      hostExists(plan, draft.host)
        ? { ...plan, lights: { ...plan.lights, [id]: { id, ...draft } } }
        : plan,
    ),
});

export const updateLight = (id: string, patch: LightPatch): Command => ({
  name: "updateLight",
  run: (project) =>
    updateActivePlan(project, (plan) => {
      const light = plan.lights[id];
      if (!light) return plan;
      if (patch.host && !hostExists(plan, patch.host)) return plan;
      const next = { ...light, ...patch };
      if (JSON.stringify(next) === JSON.stringify(light)) return plan;
      return { ...plan, lights: { ...plan.lights, [id]: next } };
    }),
});

export const removeLight = (id: string): Command => ({
  name: "removeLight",
  run: (project) =>
    updateActivePlan(project, (plan) => {
      if (!plan.lights[id]) return plan;
      const lights = { ...plan.lights };
      delete lights[id];
      return { ...plan, lights };
    }),
});
