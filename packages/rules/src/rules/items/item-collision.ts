import { ruleParams } from "@kvadratura/catalog";
import { convexOverlap } from "@kvadratura/geometry";
import { activePlan, itemFootprint } from "@kvadratura/model";
import { createFinding, type Rule } from "../../types";
import {
  centerOf,
  isItemTouched,
  related,
  solidItems,
  verticalOverlap,
  wallShapes,
} from "./item-geometry";

const { params, source } = ruleParams["item.collision"];

export const itemCollision: Rule = {
  id: "item.collision",
  level: "error",
  scope: { entities: ["items", "walls", "nodes"], settings: false },
  source,
  check: (project, change) => {
    const plan = activePlan(project);
    const items = solidItems(plan);
    const walls = wallShapes(plan);
    return items
      .filter(({ item }) => isItemTouched(item, change))
      .flatMap(({ item }) => {
        const shape = itemFootprint(item);
        const wall = walls.find(({ outline }) =>
          convexOverlap(shape, outline, params.tolerance),
        );
        const other = items.find(
          ({ item: candidate }) =>
            candidate.id !== item.id &&
            verticalOverlap(item, candidate) &&
            !related(plan, item, candidate) &&
            convexOverlap(shape, itemFootprint(candidate), params.tolerance),
        );
        const hit = wall?.wall.id ?? other?.item.id;
        return hit
          ? [createFinding(itemCollision, [item.id, hit], centerOf(item))]
          : [];
      });
  },
};
