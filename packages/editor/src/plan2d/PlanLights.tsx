import type { Plan } from "@kvadratura/model";
import type { Viewport } from "../store/editor-ui-store";
import { LightSymbol } from "./LightSymbol";

type PlanLightsProps = {
  plan: Plan;
  viewport: Viewport;
  selectedId: string | null;
};

export function PlanLights({ plan, viewport, selectedId }: PlanLightsProps) {
  return (
    <g>
      {Object.values(plan.lights).map((light) => (
        <LightSymbol
          key={light.id}
          light={light}
          viewport={viewport}
          tone={light.id === selectedId ? "selected" : "plain"}
        />
      ))}
    </g>
  );
}
