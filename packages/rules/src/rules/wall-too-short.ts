import { ruleParams } from "@kvadratura/catalog";
import { activePlan } from "@kvadratura/model";
import { createFinding, type Rule } from "../types";
import { touchedWalls } from "./touched-walls";

const { params, source } = ruleParams["wall.too-short"];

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
