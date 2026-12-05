import type { Plan } from "@kvadratura/model";
import type { Viewport } from "../store/editor-ui-store";
import { LightSymbol } from "./LightSymbol";

type PlanLightsProps = {
  plan: Plan;
  viewport: Viewport;
  selectedIds: readonly string[];
};

export function PlanLights({ plan, viewport, selectedIds }: PlanLightsProps) {
  return (
    <g>
      {Object.values(plan.lights).map((light) => (
        <LightSymbol
          key={light.id}
          light={light}
          viewport={viewport}
          tone={selectedIds.includes(light.id) ? "selected" : "plain"}
        />
      ))}
    </g>
  );
}
