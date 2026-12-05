import { openingFrame, type Plan } from "@kvadratura/model";
import type { Viewport } from "../store/editor-ui-store";
import { OpeningSymbol, type SymbolTone } from "./OpeningSymbol";

type PlanOpeningsProps = {
  plan: Plan;
  viewport: Viewport;
  selectedIds: readonly string[];
  hoveredId: string | null;
};

const toneOf = (
  id: string,
  selectedIds: readonly string[],
  hoveredId: string | null,
): SymbolTone => {
  if (selectedIds.includes(id)) return "selected";
  if (id === hoveredId) return "hover";
  return "plain";
};

export function PlanOpenings({
  plan,
  viewport,
  selectedIds,
  hoveredId,
}: PlanOpeningsProps) {
  return (
    <g>
      {Object.values(plan.openings).map((opening) => {
        const frame = openingFrame(plan, opening);
        return frame ? (
          <OpeningSymbol
            key={opening.id}
            frame={frame}
            viewport={viewport}
            tone={toneOf(opening.id, selectedIds, hoveredId)}
          />
        ) : null;
      })}
    </g>
  );
}
