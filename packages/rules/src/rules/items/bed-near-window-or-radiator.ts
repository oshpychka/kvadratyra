import { findOpeningType, ruleParams } from "@kvadratura/catalog";
import {
  add,
  polygonDistance,
  convexOverlap,
  scale,
  sub,
} from "@kvadratura/geometry";
import {
  activePlan,
  itemAxes,
  itemFootprint,
  openingFrame,
  rectangleAround,
  type Item,
  type Plan,
} from "@kvadratura/model";
import { createFinding, type Rule } from "../../types";
import { centerOf, isItemTouched, placedItems } from "./item-geometry";

const { params, source } = ruleParams["bed.near-window-or-radiator"];

const windowOutlines = (plan: Plan) =>
  Object.values(plan.openings).flatMap((opening) => {
    if (findOpeningType(opening.catalogId)?.kind !== "window") return [];
    const frame = openingFrame(plan, opening);
    if (!frame) return [];
    const side = scale(frame.normal, frame.wall.thickness / 2);
    return [
      [
        add(frame.start, side),
        add(frame.end, side),
        sub(frame.end, side),
        sub(frame.start, side),
      ],
    ];
  });

const headZone = (bed: Item) =>
  rectangleAround(
    sub(
      bed.position,
      scale(
        itemAxes(bed.rotation).front,
        bed.size.depth / 2 + params.windowGap / 2,
      ),
    ),
    bed.size.width,
    params.windowGap,
    bed.rotation,
  );

export const bedNearWindowOrRadiator: Rule = {
  id: "bed.near-window-or-radiator",
  level: "hint",
  scope: { entities: ["items", "openings", "walls", "nodes"], settings: false },
  source,
  check: (project, change) => {
    const plan = activePlan(project);
    const items = placedItems(plan);
    const windows = windowOutlines(plan);
    const radiators = items.filter(({ type }) => type.role === "radiator");
    return items
      .filter(
        ({ type, item }) => type.role === "bed" && isItemTouched(item, change),
      )
      .flatMap(({ item: bed }) => {
        const zone = headZone(bed);
        if (windows.some((outline) => convexOverlap(zone, outline)))
          return [
            createFinding(bedNearWindowOrRadiator, [bed.id], centerOf(bed), {
              reason: "window",
            }),
          ];
        const radiator = radiators.find(
          ({ item }) =>
            polygonDistance(itemFootprint(bed), itemFootprint(item)) <
            params.radiatorGap,
        );
        return radiator
          ? [
              createFinding(
                bedNearWindowOrRadiator,
                [bed.id, radiator.item.id],
                centerOf(bed),
                { reason: "radiator" },
              ),
            ]
          : [];
      });
  },
};
