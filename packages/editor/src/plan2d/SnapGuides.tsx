import type { Viewport } from "../store/editor-ui-store";
import { toScreen } from "./plan-view";
import type { Guide } from "./snap-point";

export function SnapGuides({
  guides,
  viewport,
}: {
  guides: Guide[];
  viewport: Viewport;
}) {
  return guides.map((guide, index) => {
    const from = toScreen(viewport, guide.from);
    const to = toScreen(viewport, guide.to);
    return (
      <line
        key={index}
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        strokeDasharray="4 4"
        className="stroke-accent/60"
      />
    );
  });
}
