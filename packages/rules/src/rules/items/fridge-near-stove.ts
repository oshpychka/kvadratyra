import { ruleParams } from "@kvadratura/catalog";
import { polygonDistance } from "@kvadratura/geometry";
import { activePlan, itemFootprint } from "@kvadratura/model";
import { createFinding, type Rule } from "../../types";
import { centerOf, isItemTouched, placedItems } from "./item-geometry";

const { params, source } = ruleParams["kitchen.fridge-near-stove"];

export const fridgeNearStove: Rule = {
  id: "kitchen.fridge-near-stove",
  level: "warning",
  scope: { entities: ["items"], settings: false },
  source,
  check: (project, change) => {
    const items = placedItems(activePlan(project));
    const stoves = items.filter(
      ({ type }) => type.role === "gasStove" || type.role === "electricStove",
    );
    return items
      .filter(({ type }) => type.role === "fridge")
      .flatMap(({ item: fridge }) =>
        stoves.flatMap(({ item: stove, type }) => {
          if (!isItemTouched(fridge, change) && !isItemTouched(stove, change))
            return [];
          const minGap =
            type.role === "gasStove" ? params.gasGap : params.electricGap;
          const gap = polygonDistance(
            itemFootprint(fridge),
            itemFootprint(stove),
          );
          return gap < minGap
            ? [
                createFinding(
                  fridgeNearStove,
                  [fridge.id, stove.id],
                  centerOf(fridge),
                  {
                    gap: Math.round(gap),
                    minGap,
                  },
                ),
              ]
            : [];
        }),
      );
  },
};
