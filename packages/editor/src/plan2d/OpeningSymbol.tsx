import { findOpeningType } from "@kvadratura/catalog";
import { add, lerp, scale, type Vec } from "@kvadratura/geometry";
import { swingLeaves, type Leaf, type OpeningFrame } from "@kvadratura/model";
import { cx } from "@kvadratura/ui";
import type { Viewport } from "../store/editor-ui-store";
import { toScreen } from "./plan-view";

export type SymbolTone = "plain" | "hover" | "selected" | "ghost" | "blocked";

type OpeningSymbolProps = {
  frame: OpeningFrame;
  viewport: Viewport;
  tone: SymbolTone;
};

const strokeOf: Record<SymbolTone, string> = {
  plain: "stroke-ink",
  hover: "stroke-accent/70",
  selected: "stroke-accent",
  ghost: "stroke-accent",
  blocked: "stroke-error",
};

const path = (points: Vec[]) =>
  points.map(({ x, y }, index) => `${index ? "L" : "M"}${x} ${y}`).join("");

function Swing({
  leaf,
  viewport,
  tone,
}: {
  leaf: Leaf;
  viewport: Viewport;
  tone: SymbolTone;
}) {
  const hinge = toScreen(viewport, leaf.hinge);
  const open = toScreen(viewport, leaf.open);
  const closed = toScreen(viewport, leaf.closed);
  const radius = leaf.radius * viewport.scale;
  const cross =
    (open.x - hinge.x) * (closed.y - hinge.y) -
    (open.y - hinge.y) * (closed.x - hinge.x);
  return (
    <g>
      <path
        d={`M${open.x} ${open.y}A${radius} ${radius} 0 0 ${cross > 0 ? 1 : 0} ${closed.x} ${closed.y}`}
        strokeDasharray="3 3"
        strokeWidth={1}
        fill="none"
        className={cx(strokeOf[tone], tone === "plain" && "opacity-50")}
      />
      <line
        x1={hinge.x}
        y1={hinge.y}
        x2={open.x}
        y2={open.y}
        strokeWidth={2}
        className={strokeOf[tone]}
      />
    </g>
  );
}

export function OpeningSymbol({ frame, viewport, tone }: OpeningSymbolProps) {
  const type = findOpeningType(frame.opening.catalogId);
  const half = frame.wall.thickness / 2;
  const across = (point: Vec, amount: number) =>
    toScreen(viewport, add(point, scale(frame.normal, amount)));
  const start = toScreen(viewport, frame.start);
  const end = toScreen(viewport, frame.end);
  const thickness = Math.max(2, frame.wall.thickness * viewport.scale);
  const stroke = strokeOf[tone];
  const side = frame.opening.swing === "inside" ? 1 : -1;
  const jambs =
    path([across(frame.start, -half), across(frame.start, half)]) +
    path([across(frame.end, -half), across(frame.end, half)]);

  return (
    <g className="pointer-events-none">
      <line
        x1={start.x}
        y1={start.y}
        x2={end.x}
        y2={end.y}
        strokeWidth={thickness + 4}
        className={cx(
          tone === "ghost" && "stroke-accent-soft",
          tone === "blocked" && "stroke-error-soft",
          tone !== "ghost" && tone !== "blocked" && "stroke-canvas",
        )}
      />
      <path d={jambs} strokeWidth={1.5} className={stroke} />
      {type?.kind === "window" && (
        <path
          d={
            path([
              across(frame.start, -half / 3),
              across(frame.end, -half / 3),
            ]) +
            path([across(frame.start, half / 3), across(frame.end, half / 3)]) +
            path([across(frame.start, 0), across(frame.end, 0)])
          }
          strokeWidth={1}
          fill="none"
          className={stroke}
        />
      )}
      {type?.kind === "door" &&
        (type.motion === "swing" || type.motion === "swingDouble") &&
        swingLeaves(frame, type.sashes).map((leaf, index) => (
          <Swing key={index} leaf={leaf} viewport={viewport} tone={tone} />
        ))}
      {type?.kind === "door" && type.motion === "slide" && (
        <path
          d={path([
            across(frame.start, side * (half + 30)),
            across(lerp(frame.start, frame.end, 1.05), side * (half + 30)),
          ])}
          strokeWidth={3}
          className={stroke}
        />
      )}
      {type?.kind === "door" && type.motion === "pocket" && (
        <path
          d={path([
            across(lerp(frame.start, frame.end, -0.9), 0),
            across(frame.end, 0),
          ])}
          strokeWidth={2}
          strokeDasharray="5 3"
          className={stroke}
        />
      )}
      {type?.kind === "door" && type.motion === "fold" && (
        <path
          d={path([
            across(frame.start, 0),
            across(
              lerp(frame.start, frame.end, 0.25),
              side * frame.opening.width * 0.22,
            ),
            across(lerp(frame.start, frame.end, 0.5), 0),
            across(
              lerp(frame.start, frame.end, 0.75),
              side * frame.opening.width * 0.22,
            ),
            across(frame.end, 0),
          ])}
          strokeWidth={1.5}
          fill="none"
          className={stroke}
        />
      )}
    </g>
  );
}
