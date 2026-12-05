import type { Plan } from "@kvadratura/model";
import type { Viewport } from "../store/editor-ui-store";
import { ItemGaps } from "./ItemGaps";
import { ItemSymbol } from "./ItemSymbol";
import { LightSymbol } from "./LightSymbol";
import { PlanItems } from "./PlanItems";
import { PlanLights } from "./PlanLights";
import type { Ghost } from "./usePlacement";

type PlanInteriorProps = {
  plan: Plan;
  viewport: Viewport;
  selectedItemIds: readonly string[];
  selectedLightIds: readonly string[];
  measuredId: string | null;
  hoveredItemId: string | null;
  ghost: Ghost;
};

export function PlanInterior({
  plan,
  viewport,
  selectedItemIds,
  selectedLightIds,
  measuredId,
  hoveredItemId,
  ghost,
}: PlanInteriorProps) {
  const measured = measuredId ? plan.items[measuredId] : undefined;
  return (
    <>
      <PlanItems
        plan={plan}
        viewport={viewport}
        selectedIds={selectedItemIds}
        hoveredId={hoveredItemId}
      />
      <PlanLights
        plan={plan}
        viewport={viewport}
        selectedIds={selectedLightIds}
      />
      {measured && measured.host.kind !== "item" && (
        <ItemGaps item={measured} plan={plan} viewport={viewport} />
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
