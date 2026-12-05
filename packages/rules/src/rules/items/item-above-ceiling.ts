import { ruleParams } from "@kvadratura/catalog";
import { activePlan } from "@kvadratura/model";
import { createFinding, type Rule } from "../../types";
import { centerOf, isItemTouched, placedItems } from "./item-geometry";

const { source } = ruleParams["item.above-ceiling"];

export const itemAboveCeiling: Rule = {
  id: "item.above-ceiling",
  level: "error",
  scope: { entities: ["items"], settings: true },
  source,
  check: (project, change) =>
    placedItems(activePlan(project))
      .filter(({ item }) => isItemTouched(item, change))
      .filter(
        ({ item }) =>
          item.position.z + item.size.height > project.settings.ceilingHeight,
      )
      .map(({ item }) =>
        createFinding(itemAboveCeiling, [item.id], centerOf(item), {
          ceiling: project.settings.ceilingHeight,
        }),
      ),
};
