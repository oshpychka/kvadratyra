import { ruleParams } from "@kvadratura/catalog";
import { collinearOverlap, lerp } from "@kvadratura/geometry";
import { activePlan, type Plan, type Wall } from "@kvadratura/model";
import { createFinding, type Rule } from "../types";
import { isWallTouched } from "./touched-walls";

const { params, source } = ruleParams["wall.overlap"];

const endsOf = (plan: Plan, wall: Wall) => {
  const start = plan.nodes[wall.startNodeId];
  const end = plan.nodes[wall.endNodeId];
  return start && end ? { start, end } : null;
};

export const wallOverlap: Rule = {
  id: "wall.overlap",
  level: "error",
  scope: { entities: ["walls", "nodes"], settings: false },
  source,
  check: (project, change) => {
    const plan = activePlan(project);
    const walls = Object.values(plan.walls);
    const findings = [];
    for (let i = 0; i < walls.length; i += 1) {
      const first = walls[i]!;
      const a = endsOf(plan, first);
      if (!a) continue;
      for (let j = i + 1; j < walls.length; j += 1) {
        const second = walls[j]!;
        const b = endsOf(plan, second);
        if (!b || first.levelId !== second.levelId) continue;
        if (!isWallTouched(first, change) && !isWallTouched(second, change))
          continue;
        const overlap = collinearOverlap(
          a.start,
          a.end,
          b.start,
          b.end,
          params.lineTolerance,
        );
        if (overlap <= params.minOverlap) continue;
        const at = lerp(b.start, b.end, 0.5);
        findings.push(
          createFinding(wallOverlap, [first.id, second.id], {
            x: Math.round(at.x),
            y: Math.round(at.y),
          }),
        );
      }
    }
    return findings;
  },
};
