import type { Vec } from "@kvadratura/geometry";
import type { Viewport } from "../store/editor-ui-store";
import { toScreen } from "./plan-view";

type MarqueeBoxProps = { from: Vec; to: Vec; viewport: Viewport };

export function MarqueeBox({ from, to, viewport }: MarqueeBoxProps) {
  const a = toScreen(viewport, from);
  const b = toScreen(viewport, to);
  return (
    <rect
      x={Math.min(a.x, b.x)}
      y={Math.min(a.y, b.y)}
      width={Math.abs(a.x - b.x)}
      height={Math.abs(a.y - b.y)}
      className="fill-accent/8 stroke-accent"
      strokeWidth={1}
      pointerEvents="none"
    />
  );
}
