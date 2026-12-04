import { activePlan } from "./plan";
import type { EntityKind, Plan, Project } from "./schema/project";

export type ChangeSet = {
  all: boolean;
  settings: boolean;
  entities: Partial<Record<EntityKind, ReadonlySet<string>>>;
};

export const FULL_CHANGE: ChangeSet = {
  all: true,
  settings: true,
  entities: {},
};

const entityKinds: EntityKind[] = [
  "levels",
  "nodes",
  "walls",
  "openings",
  "rooms",
  "items",
  "lights",
];

const changedIds = (previous: Plan[EntityKind], next: Plan[EntityKind]) => {
  const ids = new Set<string>();
  for (const id of Object.keys(next)) {
    if (previous[id] !== next[id]) ids.add(id);
  }
  for (const id of Object.keys(previous)) {
    if (!(id in next)) ids.add(id);
  }
  return ids;
};

export const diffProjects = (previous: Project, next: Project): ChangeSet => {
  if (previous.activeVariantId !== next.activeVariantId) return FULL_CHANGE;
  const before = activePlan(previous);
  const after = activePlan(next);
  const entities: ChangeSet["entities"] = {};
  for (const kind of entityKinds) {
    if (before[kind] === after[kind]) continue;
    const ids = changedIds(before[kind], after[kind]);
    if (ids.size > 0) entities[kind] = ids;
  }
  return {
    all: false,
    settings: previous.settings !== next.settings,
    entities,
  };
};

export const isEmptyChange = (change: ChangeSet) =>
  !change.all && !change.settings && Object.keys(change.entities).length === 0;
