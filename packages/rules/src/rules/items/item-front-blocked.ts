import { ruleParams } from "@kvadratura/catalog";
import { convexOverlap } from "@kvadratura/geometry";
import { activePlan, itemFootprint } from "@kvadratura/model";
import { createFinding, type Rule } from "../../types";
import {
  centerOf,
  frontZone,
  isItemTouched,
  related,
  solidItems,
  verticalOverlap,
  wallShapes,
} from "./item-geometry";

const { source } = ruleParams["item.front-blocked"];

const TOLERANCE = 1;

export const itemFrontBlocked: Rule = {
  id: "item.front-blocked",
  level: "warning",
  scope: { entities: ["items", "walls", "nodes"], settings: false },
  source,
  check: (project, change) => {
    const plan = activePlan(project);
    const items = solidItems(plan);
    const walls = wallShapes(plan);
    return items
      .filter(({ item, type }) => type.front && isItemTouched(item, change))
      .flatMap(({ item, type }) => {
        const zone = frontZone(item, type.front!.reach);
        const blocker =
          items.find(
            ({ item: other }) =>
              other.id !== item.id &&
              verticalOverlap(item, other) &&
              !related(plan, item, other) &&
              convexOverlap(zone, itemFootprint(other), TOLERANCE),
          )?.item.id ??
          walls.find(({ outline }) => convexOverlap(zone, outline, TOLERANCE))
            ?.wall.id;
        return blocker
          ? [
              createFinding(
                itemFrontBlocked,
                [item.id, blocker],
                centerOf(item),
                {
                  kind: type.front!.kind,
                },
              ),
            ]
          : [];
      });
  },
};
