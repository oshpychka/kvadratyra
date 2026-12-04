import { ruleParams } from "@kvadratura/catalog";
import { activePlan } from "@kvadratura/model";
import { createFinding, type Rule } from "../types";
import { isOpeningTouched, middleOf, placedOpenings } from "./placed-openings";

const { source } = ruleParams["opening.outside-wall"];

export const openingOutsideWall: Rule = {
  id: "opening.outside-wall",
  level: "error",
  scope: { entities: ["openings", "walls", "nodes"], settings: false },
  source,
  check: (project, change) =>
    placedOpenings(activePlan(project))
      .filter((placed) => isOpeningTouched(placed, change))
      .filter(
        ({ opening, wallLength }) =>
          opening.offset + opening.width > Math.round(wallLength),
      )
      .map((placed) =>
        createFinding(
          openingOutsideWall,
          [placed.opening.id],
          middleOf(placed),
        ),
      ),
};
