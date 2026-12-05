import type { Plan } from "@kvadratura/model";
import type { Selection, Viewport } from "../store/editor-ui-store";
import { ItemGaps } from "./ItemGaps";
import { ItemSymbol } from "./ItemSymbol";
import { LightSymbol } from "./LightSymbol";
import { PlanItems } from "./PlanItems";
import { PlanLights } from "./PlanLights";
import type { Ghost } from "./usePlacement";

type PlanInteriorProps = {
  plan: Plan;
  viewport: Viewport;
  selection: Selection;
  hoveredItemId: string | null;
  ghost: Ghost;
};

export function PlanInterior({
  plan,
  viewport,
  selection,
  hoveredItemId,
  ghost,
}: PlanInteriorProps) {
  const selectedItem =
    selection?.kind === "item" ? plan.items[selection.id] : undefined;
  return (
    <>
      <PlanItems
        plan={plan}
        viewport={viewport}
        selectedId={selectedItem?.id ?? null}
        hoveredId={hoveredItemId}
      />
      <PlanLights
        plan={plan}
        viewport={viewport}
        selectedId={selection?.kind === "light" ? selection.id : null}
      />
      {selectedItem && selectedItem.host.kind !== "item" && (
        <ItemGaps item={selectedItem} plan={plan} viewport={viewport} />
      )}
      {ghost?.kind === "item" && (
        <ItemSymbol item={ghost.draft} viewport={viewport} tone="ghost" />
      )}
      {ghost?.kind === "light" && (
        <LightSymbol light={ghost.draft} viewport={viewport} tone="ghost" />
      )}
    </>
  );
}
