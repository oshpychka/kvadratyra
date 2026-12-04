import { ruleParams } from "@kvadratura/catalog";
import { activePlan } from "@kvadratura/model";
import { createFinding, type Rule } from "../types";
import { isOpeningTouched, middleOf, placedOpenings } from "./placed-openings";

const { source } = ruleParams["door.interior-in-exterior"];

export const doorInteriorInExterior: Rule = {
  id: "door.interior-in-exterior",
  level: "error",
  scope: { entities: ["openings", "walls"], settings: false },
  source,
  check: (project, change) =>
    placedOpenings(activePlan(project))
      .filter((placed) => isOpeningTouched(placed, change))
      .filter(({ type, wall }) => type.interior && wall.kind === "exterior")
      .map((placed) =>
        createFinding(
          doorInteriorInExterior,
          [placed.opening.id],
          middleOf(placed),
        ),
      ),
};
