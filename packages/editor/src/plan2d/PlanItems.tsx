import type { Plan } from "@kvadratura/model";
import type { Viewport } from "../store/editor-ui-store";
import { ItemSymbol, type ItemTone } from "./ItemSymbol";

type PlanItemsProps = {
  plan: Plan;
  viewport: Viewport;
  selectedIds: readonly string[];
  hoveredId: string | null;
};

const toneOf = (
  id: string,
  selectedIds: readonly string[],
  hoveredId: string | null,
): ItemTone =>
  selectedIds.includes(id) ? "selected" : id === hoveredId ? "hover" : "plain";

export function PlanItems({
  plan,
  viewport,
  selectedIds,
  hoveredId,
}: PlanItemsProps) {
  const items = Object.values(plan.items).sort(
    (a, b) =>
      a.position.z - b.position.z ||
      b.size.width * b.size.depth - a.size.width * a.size.depth,
  );
  return (
    <g>
      {items.map((item) => (
        <ItemSymbol
          key={item.id}
          item={item}
          viewport={viewport}
          tone={toneOf(item.id, selectedIds, hoveredId)}
        />
      ))}
    </g>
  );
}
