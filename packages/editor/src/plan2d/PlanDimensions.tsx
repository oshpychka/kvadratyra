import {
  add,
  angleOf,
  distance,
  dot,
  lerp,
  normalize,
  perpendicular,
  scale,
  sub,
} from "@kvadratura/geometry";
import type { Plan } from "@kvadratura/model";
import type { Viewport } from "../store/editor-ui-store";
import { DimensionLabel } from "./DimensionLabel";
import { planCentroid, toScreen, wallSegments } from "./plan-view";

type PlanDimensionsProps = { plan: Plan; viewport: Viewport };

const GAP_PX = 16;
const TICK_PX = 4;
const MIN_SCREEN_PX = 48;

export function PlanDimensions({ plan, viewport }: PlanDimensionsProps) {
  const centroid = toScreen(viewport, planCentroid(plan));
  return (
    <g aria-hidden="true">
      {wallSegments(plan).map(({ wall, start, end }) => {
        const a = toScreen(viewport, start);
        const b = toScreen(viewport, end);
        if (distance(a, b) < MIN_SCREEN_PX) return null;
        const direction = normalize(sub(b, a));
        let normal = perpendicular(direction);
        const middle = lerp(a, b, 0.5);
        if (dot(normal, sub(middle, centroid)) < 0) normal = scale(normal, -1);
        const offset = scale(
          normal,
          (wall.thickness * viewport.scale) / 2 + GAP_PX,
        );
        const from = add(a, offset);
        const to = add(b, offset);
        const tick = scale(normal, TICK_PX);
        return (
          <g key={wall.id}>
            <path
              d={`M${from.x} ${from.y}L${to.x} ${to.y}M${from.x - tick.x} ${from.y - tick.y}L${from.x + tick.x} ${from.y + tick.y}M${to.x - tick.x} ${to.y - tick.y}L${to.x + tick.x} ${to.y + tick.y}`}
              className="stroke-ink-subtle/70"
              strokeWidth={1}
              fill="none"
            />
            <DimensionLabel
              at={lerp(from, to, 0.5)}
              angle={angleOf(direction)}
              lengthMm={distance(start, end)}
            />
          </g>
        );
      })}
    </g>
  );
}
