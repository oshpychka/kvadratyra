import {
  add,
  angleOf,
  distance,
  lerp,
  scale,
  type Vec,
} from "@kvadratura/geometry";
import {
  openingClearances,
  type OpeningFrame,
  type Plan,
} from "@kvadratura/model";
import type { Viewport } from "../store/editor-ui-store";
import { DimensionLabel } from "./DimensionLabel";
import { toScreen } from "./plan-view";

type OpeningDimensionsProps = {
  frame: OpeningFrame;
  plan: Plan;
  viewport: Viewport;
};

const GAP_PX = 22;
const TICK_PX = 4;
const MIN_LABEL_PX = 34;

export function OpeningDimensions({
  frame,
  plan,
  viewport,
}: OpeningDimensionsProps) {
  const gaps = openingClearances(frame, plan);
  const side = frame.opening.swing === "inside" ? -1 : 1;
  const lift = scale(
    frame.normal,
    (side * ((frame.wall.thickness * viewport.scale) / 2 + GAP_PX)) /
      viewport.scale,
  );
  const along = (distanceMm: number): Vec =>
    toScreen(
      viewport,
      add(
        add(
          frame.start,
          scale(frame.direction, distanceMm - frame.opening.offset),
        ),
        lift,
      ),
    );
  const points = [
    gaps.startInset,
    frame.opening.offset,
    frame.opening.offset + frame.opening.width,
    Math.round(frame.wallLength) - gaps.endInset,
  ];
  const angle = angleOf(frame.direction);
  const tick = scale(frame.normal, TICK_PX);
  const marks = points.map(along);
  const line = marks
    .map(
      (point) =>
        `M${point.x - tick.x} ${point.y - tick.y}L${point.x + tick.x} ${point.y + tick.y}`,
    )
    .join("");

  return (
    <g aria-hidden="true" className="pointer-events-none">
      <path
        d={`M${marks[0]!.x} ${marks[0]!.y}L${marks[3]!.x} ${marks[3]!.y}${line}`}
        className="stroke-accent"
        strokeWidth={1}
        fill="none"
      />
      {marks.slice(1).map((mark, index) => {
        const from = marks[index]!;
        const lengthMm = points[index + 1]! - points[index]!;
        if (distance(from, mark) < MIN_LABEL_PX) return null;
        return (
          <DimensionLabel
            key={index}
            at={lerp(from, mark, 0.5)}
            angle={angle}
            lengthMm={lengthMm}
            tone={index === 1 ? "accent" : "plain"}
          />
        );
      })}
    </g>
  );
}
