import { ruleParams } from "@kvadratura/catalog";
import { polygonsOverlap } from "@kvadratura/geometry";
import { activePlan, swingLeaves, sweepPolygon } from "@kvadratura/model";
import { createFinding, type Rule } from "../types";
import {
  isOpeningTouched,
  middleOf,
  placedOpenings,
  type PlacedOpening,
} from "./placed-openings";

const { source } = ruleParams["door.swing-clash"];

const sweeps = (placed: PlacedOpening) =>
  swingLeaves(placed, placed.type.sashes).map((leaf) => sweepPolygon(leaf));

export const doorSwingClash: Rule = {
  id: "door.swing-clash",
  level: "error",
  scope: { entities: ["openings", "walls", "nodes"], settings: false },
  source,
  check: (project, change) => {
    const doors = placedOpenings(activePlan(project)).filter(
      ({ type }) =>
        type.kind === "door" &&
        (type.motion === "swing" || type.motion === "swingDouble"),
    );
    return doors.flatMap((first, index) =>
      doors.slice(index + 1).flatMap((second) => {
        if (
          !isOpeningTouched(first, change) &&
          !isOpeningTouched(second, change)
        )
          return [];
        const clash = sweeps(first).some((a) =>
          sweeps(second).some((b) => polygonsOverlap(a, b)),
        );
        return clash
          ? [
              createFinding(
                doorSwingClash,
                [first.opening.id, second.opening.id],
                middleOf(second),
              ),
            ]
          : [];
      }),
    );
  },
};
