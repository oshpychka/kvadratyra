import type { ChangeSet, Plan, Wall } from "@kvadratura/model";

export const isWallTouched = (wall: Wall, change: ChangeSet) =>
  change.all ||
  Boolean(
    change.entities.walls?.has(wall.id) ||
    change.entities.nodes?.has(wall.startNodeId) ||
    change.entities.nodes?.has(wall.endNodeId),
  );

export const touchedWalls = (plan: Plan, change: ChangeSet): Wall[] =>
  Object.values(plan.walls).filter((wall) => isWallTouched(wall, change));
