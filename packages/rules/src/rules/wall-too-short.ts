import { ruleParams } from "@kvadratura/catalog";
import {
  activePlan,
  type ChangeSet,
  type Plan,
  type Wall,
} from "@kvadratura/model";
import { createFinding, type Rule } from "../types";

const { params, source } = ruleParams["wall.too-short"];

const touchedWalls = (plan: Plan, change: ChangeSet): Wall[] => {
  const walls = Object.values(plan.walls);
  if (change.all) return walls;
  const changedWalls = change.entities.walls;
  const changedNodes = change.entities.nodes;
  return walls.filter(
    (wall) =>
      changedWalls?.has(wall.id) ||
      changedNodes?.has(wall.startNodeId) ||
      changedNodes?.has(wall.endNodeId),
  );
};

export const wallTooShort: Rule = {
  id: "wall.too-short",
  level: "error",
  scope: { entities: ["walls", "nodes"], settings: false },
  source,
  check: (project, change) => {
    const plan = activePlan(project);
    return touchedWalls(plan, change).flatMap((wall) => {
      const start = plan.nodes[wall.startNodeId];
      const end = plan.nodes[wall.endNodeId];
      if (!start || !end) return [];
      const length = Math.round(Math.hypot(end.x - start.x, end.y - start.y));
      if (length >= params.minLength) return [];
      const at = {
        x: Math.round((start.x + end.x) / 2),
        y: Math.round((start.y + end.y) / 2),
      };
      return [
        createFinding(wallTooShort, [wall.id], at, {
          minLength: params.minLength,
        }),
      ];
    });
  },
};
