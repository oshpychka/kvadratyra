import type { Vec } from "@kvadratura/geometry";
import {
  groupSize,
  itemFootprint,
  openingFrame,
  type Group,
  type Plan,
} from "@kvadratura/model";
import type { Selection } from "../store/editor-ui-store";

export type Member = {
  kind: "wall" | "opening" | "item" | "light";
  id: string;
};

type Box = { from: Vec; to: Vec };

const memberKeys = {
  wall: "wallIds",
  opening: "openingIds",
  item: "itemIds",
  light: "lightIds",
} as const;

export const EMPTY_GROUP: Group = {
  wallIds: [],
  openingIds: [],
  itemIds: [],
  lightIds: [],
};

const inside = (box: Box) => {
  const left = Math.min(box.from.x, box.to.x);
  const right = Math.max(box.from.x, box.to.x);
  const top = Math.min(box.from.y, box.to.y);
  const bottom = Math.max(box.from.y, box.to.y);
  return (point: Vec) =>
    point.x >= left && point.x <= right && point.y >= top && point.y <= bottom;
};

export const membersInBox = (plan: Plan, box: Box): Group => {
  const within = inside(box);
  return {
    wallIds: Object.values(plan.walls)
      .filter(
        (wall) =>
          within(plan.nodes[wall.startNodeId]!) &&
          within(plan.nodes[wall.endNodeId]!),
      )
      .map((wall) => wall.id),
    openingIds: Object.values(plan.openings)
      .filter((opening) => {
        const frame = openingFrame(plan, opening);
        return (
          frame &&
          within({
            x: (frame.start.x + frame.end.x) / 2,
            y: (frame.start.y + frame.end.y) / 2,
          })
        );
      })
      .map((opening) => opening.id),
    itemIds: Object.values(plan.items)
      .filter((item) => itemFootprint(item).every(within))
      .map((item) => item.id),
    lightIds: Object.values(plan.lights)
      .filter((light) => within(light.position) && light.points.every(within))
      .map((light) => light.id),
  };
};

export const everything = (plan: Plan): Group => ({
  wallIds: Object.keys(plan.walls),
  openingIds: Object.keys(plan.openings),
  itemIds: Object.keys(plan.items),
  lightIds: Object.keys(plan.lights),
});

export const hasMember = (group: Group, member: Member) =>
  group[memberKeys[member.kind]].includes(member.id);

export const toggleMember = (group: Group, member: Member): Group => {
  const key = memberKeys[member.kind];
  const ids = group[key];
  return {
    ...group,
    [key]: ids.includes(member.id)
      ? ids.filter((id) => id !== member.id)
      : [...ids, member.id],
  };
};

export const groupOf = (selection: Selection): Group =>
  selection && selection.kind !== "room"
    ? toggleMember(EMPTY_GROUP, { kind: selection.kind, id: selection.id })
    : EMPTY_GROUP;

export const loneMember = (group: Group): Selection => {
  if (groupSize(group) !== 1) return null;
  const kind = (Object.keys(memberKeys) as Member["kind"][]).find(
    (each) => group[memberKeys[each]].length === 1,
  )!;
  return { kind, id: group[memberKeys[kind]][0]! };
};

export const existingMembers = (plan: Plan, group: Group): Group => ({
  wallIds: group.wallIds.filter((id) => plan.walls[id]),
  openingIds: group.openingIds.filter((id) => plan.openings[id]),
  itemIds: group.itemIds.filter((id) => plan.items[id]),
  lightIds: group.lightIds.filter((id) => plan.lights[id]),
});

export const highlighted = (
  plan: Plan,
  selection: Selection,
  group: Group | null,
): Group => existingMembers(plan, group ?? groupOf(selection));
