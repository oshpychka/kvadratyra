import { ruleParams } from "@kvadratura/catalog";
import { activePlan, openingClearances } from "@kvadratura/model";
import { createFinding, type Rule } from "../types";
import { isOpeningTouched, middleOf, placedOpenings } from "./placed-openings";

const { params, source } = ruleParams["door.near-corner"];

export const doorNearCorner: Rule = {
  id: "door.near-corner",
  level: "warning",
  scope: { entities: ["openings", "walls", "nodes"], settings: false },
  source,
  check: (project, change) => {
    const plan = activePlan(project);
    return placedOpenings(plan)
      .filter((placed) => placed.type.kind === "door")
      .filter((placed) => isOpeningTouched(placed, change))
      .filter((placed) => {
        const gaps = openingClearances(placed, plan);
        return (
          (gaps.startInset > 0 && gaps.start < params.minGap) ||
          (gaps.endInset > 0 && gaps.end < params.minGap)
        );
      })
      .map((placed) =>
        createFinding(doorNearCorner, [placed.opening.id], middleOf(placed), {
          minGap: params.minGap,
        }),
      );
  },
};
