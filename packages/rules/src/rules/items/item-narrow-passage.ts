import { ruleParams } from "@kvadratura/catalog";
import { add, scale, segmentCrossing, type Vec } from "@kvadratura/geometry";
import {
  activePlan,
  itemAxes,
  itemFootprint,
  type Item,
} from "@kvadratura/model";
import { createFinding, type Rule } from "../../types";
import {
  centerOf,
  isItemTouched,
  solidItems,
  wallShapes,
} from "./item-geometry";

const { params, source } = ruleParams["item.narrow-passage"];

const edges = (polygon: Vec[]) =>
  polygon.map(
    (point, index) => [point, polygon[(index + 1) % polygon.length]!] as const,
  );

const firstHit = (origin: Vec, direction: Vec, shapes: Vec[][]) => {
  const reach = params.minPassage + 1;
  const far = add(origin, scale(direction, reach));
  let nearest: number | null = null;
  for (const shape of shapes)
    for (const [a, b] of edges(shape)) {
      const crossing = segmentCrossing(origin, far, a, b);
      if (crossing && (nearest === null || crossing.t < nearest))
        nearest = crossing.t;
    }
  return nearest === null ? null : nearest * reach;
};

const passageInFront = (item: Item, shapes: Vec[][]) => {
  const { front, right } = itemAxes(item.rotation);
  const edgeCenter = add(item.position, scale(front, item.size.depth / 2));
  const gaps = [-0.35, 0, 0.35].map((share) =>
    firstHit(
      add(edgeCenter, scale(right, item.size.width * share)),
      front,
      shapes,
    ),
  );
  if (gaps.some((gap) => gap === null)) return null;
  return Math.max(...(gaps as number[]));
};

export const itemNarrowPassage: Rule = {
  id: "item.narrow-passage",
  level: "warning",
  scope: { entities: ["items", "walls", "nodes"], settings: false },
  source,
  check: (project, change) => {
    const plan = activePlan(project);
    const items = solidItems(plan).filter(
      ({ item, type }) =>
        type.mount === "floor" && item.size.height >= params.minHeight,
    );
    const walls = wallShapes(plan).map(({ outline }) => outline);
    return items
      .filter(({ item }) => isItemTouched(item, change))
      .flatMap(({ item }) => {
        const others = items
          .filter(({ item: other }) => other.id !== item.id)
          .map(({ item: other }) => itemFootprint(other));
        const gap = passageInFront(item, [...walls, ...others]);
        if (
          gap === null ||
          gap <= params.ignoreBelow ||
          gap >= params.minPassage
        )
          return [];
        return [
          createFinding(itemNarrowPassage, [item.id], centerOf(item), {
            gap: Math.round(gap),
            minPassage: params.minPassage,
          }),
        ];
      });
  },
};
