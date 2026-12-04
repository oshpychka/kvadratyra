import { ruleParams } from "@kvadratura/catalog";
import { activePlan } from "@kvadratura/model";
import { createFinding, type Rule } from "../types";
import { isOpeningTouched, middleOf, placedOpenings } from "./placed-openings";

const { params, source } = ruleParams["opening.overlap"];

export const openingOverlap: Rule = {
  id: "opening.overlap",
  level: "error",
  scope: { entities: ["openings", "walls", "nodes"], settings: false },
  source,
  check: (project, change) => {
    const placed = placedOpenings(activePlan(project));
    return placed.flatMap((first, index) =>
      placed.slice(index + 1).flatMap((second) => {
        if (first.wall.id !== second.wall.id) return [];
        if (
          !isOpeningTouched(first, change) &&
          !isOpeningTouched(second, change)
        )
          return [];
        const a = first.opening;
        const b = second.opening;
        const gap =
          Math.max(a.offset, b.offset) -
          Math.min(a.offset + a.width, b.offset + b.width);
        if (gap >= params.minGap) return [];
        return [createFinding(openingOverlap, [a.id, b.id], middleOf(second))];
      }),
    );
  },
};
