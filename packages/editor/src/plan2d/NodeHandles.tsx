import type { Plan } from "@kvadratura/model";
import type { Viewport } from "../store/editor-ui-store";
import { toScreen } from "./plan-view";
import type { SnapResult } from "./snap-point";
import { SnapGuides } from "./SnapGuides";

type NodeHandlesProps = {
  plan: Plan;
  viewport: Viewport;
  nodeIds: string[];
  snap: SnapResult | null;
};

export function NodeHandles({
  plan,
  viewport,
  nodeIds,
  snap,
}: NodeHandlesProps) {
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {snap && <SnapGuides guides={snap.guides} viewport={viewport} />}
      {[...new Set(nodeIds)].map((id) => {
        const node = plan.nodes[id];
        if (!node) return null;
        const at = toScreen(viewport, node);
        return (
          <circle
            key={id}
            cx={at.x}
            cy={at.y}
            r={5}
            strokeWidth={2}
            className="fill-canvas stroke-accent"
          />
        );
      })}
    </g>
  );
}
