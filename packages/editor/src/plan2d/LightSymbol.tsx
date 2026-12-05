import type { Light } from "@kvadratura/model";
import { cx } from "@kvadratura/ui";
import type { Viewport } from "../store/editor-ui-store";
import type { ItemTone } from "./ItemSymbol";
import { toScreen } from "./plan-view";

const RADIUS_PX = 7;

type LightSymbolProps = {
  light: Pick<Light, "kind" | "position" | "points" | "on" | "rotation">;
  viewport: Viewport;
  tone: ItemTone;
};

const strokeOf = (tone: ItemTone) =>
  tone === "selected" || tone === "ghost"
    ? "stroke-accent"
    : tone === "blocked"
      ? "stroke-error"
      : "stroke-ink";

export function LightSymbol({ light, viewport, tone }: LightSymbolProps) {
  const stroke = strokeOf(tone);
  const width = tone === "selected" || tone === "hover" ? 1.75 : 1.25;
  if (light.kind === "ledStrip") {
    const points = light.points
      .map((point) => toScreen(viewport, point))
      .map((point) => `${point.x},${point.y}`)
      .join(" ");
    return (
      <g pointerEvents="none">
        <polyline
          points={points}
          className="fill-none stroke-[#f0b960]"
          strokeWidth={5}
          strokeLinecap="round"
          opacity={light.on ? 0.55 : 0.2}
        />
        <polyline
          points={points}
          className={cx("fill-none", stroke)}
          strokeWidth={width}
          strokeDasharray="6 3"
        />
      </g>
    );
  }
  const center = toScreen(viewport, light.position);
  const r = RADIUS_PX;
  return (
    <g
      transform={`translate(${center.x} ${center.y}) rotate(${light.rotation})`}
      pointerEvents="none"
      opacity={tone === "ghost" ? 0.7 : 1}
    >
      {light.on && (
        <circle r={r + 4} className="fill-[#f0b960]" opacity={0.35} />
      )}
      {light.kind === "sconce" ? (
        <path
          d={`M ${-r} 0 A ${r} ${r} 0 0 0 ${r} 0 Z`}
          className={cx("fill-canvas", stroke)}
          strokeWidth={width}
        />
      ) : (
        <circle
          r={r}
          className={cx("fill-canvas", stroke)}
          strokeWidth={width}
        />
      )}
      {(light.kind === "pendant" ||
        light.kind === "chandelier" ||
        light.kind === "spot" ||
        light.kind === "track") && (
        <path
          d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7} M ${r * 0.7} ${-r * 0.7} L ${-r * 0.7} ${r * 0.7}`}
          className={stroke}
          strokeWidth={width}
        />
      )}
      {(light.kind === "floorLamp" || light.kind === "tableLamp") && (
        <circle r={2} className={cx("fill-ink", stroke)} strokeWidth={0} />
      )}
    </g>
  );
}
