import type { Plan } from "@kvadratura/model";
import type { Selection } from "../../store/editor-ui-store";

const kinds = [
  ["item", "items"],
  ["light", "lights"],
  ["opening", "openings"],
  ["wall", "walls"],
  ["room", "rooms"],
] as const;

export const selectionFor = (plan: Plan, ids: readonly string[]): Selection => {
  for (const [kind, key] of kinds) {
    const id = ids.find((candidate) => candidate in plan[key]);
    if (id) return { kind, id };
  }
  return null;
};
