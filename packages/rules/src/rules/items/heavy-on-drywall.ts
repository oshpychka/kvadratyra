import { ruleParams } from "@kvadratura/catalog";
import { activePlan } from "@kvadratura/model";
import { createFinding, type Rule } from "../../types";
import { centerOf, isItemTouched, placedItems } from "./item-geometry";

const { source } = ruleParams["item.heavy-on-drywall"];

export const heavyOnDrywall: Rule = {
  id: "item.heavy-on-drywall",
  level: "warning",
  scope: { entities: ["items", "walls"], settings: false },
  source,
  check: (project, change) => {
    const plan = activePlan(project);
    return placedItems(plan)
      .filter(({ item }) => isItemTouched(item, change))
      .filter(
        ({ item, type }) =>
          type.heavyOnWall &&
          item.host.kind === "wall" &&
          plan.walls[item.host.wallId]?.structureMaterial === "drywall",
      )
      .map(({ item }) =>
        createFinding(heavyOnDrywall, [item.id], centerOf(item)),
      );
  },
};
