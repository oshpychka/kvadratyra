import {
  isMaterialAllowed,
  ruleParams,
  type Surface,
} from "@kvadratura/catalog";
import { lerp } from "@kvadratura/geometry";
import {
  activePlan,
  roomShapes,
  type Finish,
  type Point2,
} from "@kvadratura/model";
import { createFinding, type Finding, type Rule } from "../types";

const { source } = ruleParams["finish.wrong-surface"];

const isWrong = (finish: Finish | null, surface: Surface) =>
  finish !== null && !isMaterialAllowed(finish.materialId, surface);

const round = (point: Point2) => ({
  x: Math.round(point.x),
  y: Math.round(point.y),
});

export const finishWrongSurface: Rule = {
  id: "finish.wrong-surface",
  level: "error",
  scope: { entities: ["walls", "rooms"], settings: false },
  source,
  check: (project) => {
    const plan = activePlan(project);
    const findings: Finding[] = [];
    for (const wall of Object.values(plan.walls)) {
      const start = plan.nodes[wall.startNodeId];
      const end = plan.nodes[wall.endNodeId];
      if (!start || !end) continue;
      if (isWrong(wall.finishLeft, "wall") || isWrong(wall.finishRight, "wall"))
        findings.push(
          createFinding(
            finishWrongSurface,
            [wall.id],
            round(lerp(start, end, 0.5)),
          ),
        );
    }
    for (const shape of roomShapes(plan)) {
      const { room } = shape;
      if (
        isWrong(room.floorFinish, "floor") ||
        isWrong(room.ceilingFinish, "ceiling")
      )
        findings.push(
          createFinding(finishWrongSurface, [room.id], round(shape.label)),
        );
    }
    return findings;
  },
};
