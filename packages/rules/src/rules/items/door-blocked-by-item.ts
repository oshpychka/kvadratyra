import { ruleParams } from "@kvadratura/catalog";
import { convexOverlap } from "@kvadratura/geometry";
import {
  activePlan,
  itemFootprint,
  swingLeaves,
  sweepPolygon,
} from "@kvadratura/model";
import { createFinding, type Rule } from "../../types";
import { isOpeningTouched, middleOf, placedOpenings } from "../placed-openings";
import { isItemTouched, solidItems } from "./item-geometry";

const { params, source } = ruleParams["door.blocked-by-item"];

export const doorBlockedByItem: Rule = {
  id: "door.blocked-by-item",
  level: "error",
  scope: { entities: ["openings", "items", "walls", "nodes"], settings: false },
  source,
  check: (project, change) => {
    const plan = activePlan(project);
    const items = solidItems(plan);
    return placedOpenings(plan)
      .filter(
        ({ type }) =>
          type.kind === "door" &&
          (type.motion === "swing" || type.motion === "swingDouble"),
      )
      .flatMap((door) => {
        const sweeps = swingLeaves(door, door.type.sashes).map((leaf) =>
          sweepPolygon(leaf),
        );
        const reach = door.opening.sillHeight + door.opening.height;
        return items
          .filter(
            ({ item }) =>
              (isOpeningTouched(door, change) || isItemTouched(item, change)) &&
              item.position.z < reach &&
              sweeps.some((sweep) =>
                convexOverlap(sweep, itemFootprint(item), params.tolerance),
              ),
          )
          .map(({ item }) =>
            createFinding(
              doorBlockedByItem,
              [door.opening.id, item.id],
              middleOf(door),
            ),
          );
      });
  },
};
