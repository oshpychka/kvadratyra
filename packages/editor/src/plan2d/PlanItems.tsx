import type { Plan } from "@kvadratura/model";
import type { Viewport } from "../store/editor-ui-store";
import { ItemSymbol, type ItemTone } from "./ItemSymbol";

type PlanItemsProps = {
  plan: Plan;
  viewport: Viewport;
  selectedId: string | null;
  hoveredId: string | null;
};

const toneOf = (
  id: string,
  selectedId: string | null,
  hoveredId: string | null,
): ItemTone =>
  id === selectedId ? "selected" : id === hoveredId ? "hover" : "plain";

export function PlanItems({
  plan,
  viewport,
  selectedId,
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
          tone={toneOf(item.id, selectedId, hoveredId)}
        />
      ))}
    </g>
  );
}
