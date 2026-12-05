import { ruleParams } from "@kvadratura/catalog";
import { activePlan } from "@kvadratura/model";
import { createFinding, type Rule } from "../../types";
import { centerOf, isItemTouched, placedItems } from "./item-geometry";

const { source } = ruleParams["item.non-standard-size"];

const axes = ["width", "depth", "height"] as const;

export const itemNonStandardSize: Rule = {
  id: "item.non-standard-size",
  level: "hint",
  scope: { entities: ["items"], settings: false },
  source,
  check: (project, change) =>
    placedItems(activePlan(project))
      .filter(({ item }) => isItemTouched(item, change))
      .flatMap(({ item, type }) => {
        const axis = axes.find((name) => {
          const [min, max] = type.ranges[name];
          return item.size[name] < min || item.size[name] > max;
        });
        if (!axis) return [];
        const [min, max] = type.ranges[axis];
        return [
          createFinding(itemNonStandardSize, [item.id], centerOf(item), {
            axis,
            min,
            max,
          }),
        ];
      }),
};
