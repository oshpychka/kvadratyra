import { createId, updateActivePlan } from "../plan";
import type { Plan } from "../schema/project";
import type { Opening } from "../schema/structure";
import type { Command } from "./command";

export type OpeningDraft = Omit<Opening, "id"> & { id?: string };

type OpeningPatch = Partial<Omit<Opening, "id">>;

const withOpening = (
  plan: Plan,
  id: string,
  update: (opening: Opening) => Opening | null,
): Plan => {
  const opening = plan.openings[id];
  if (!opening) return plan;
  const next = update(opening);
  if (next === opening) return plan;
  const openings = { ...plan.openings };
  if (next) openings[id] = next;
  else delete openings[id];
  return { ...plan, openings };
};

const isSame = (opening: Opening, patch: OpeningPatch) =>
  (Object.keys(patch) as (keyof OpeningPatch)[]).every(
    (key) => patch[key] === opening[key],
  );

export const addOpening = ({
  id = createId(),
  ...draft
}: OpeningDraft): Command => ({
  name: "addOpening",
  run: (project) =>
    updateActivePlan(project, (plan) =>
      plan.walls[draft.wallId]
        ? { ...plan, openings: { ...plan.openings, [id]: { id, ...draft } } }
        : plan,
    ),
});

export const updateOpening = (id: string, patch: OpeningPatch): Command => ({
  name: "updateOpening",
  run: (project) =>
    updateActivePlan(project, (plan) =>
      withOpening(plan, id, (opening) =>
        isSame(opening, patch) ? opening : { ...opening, ...patch },
      ),
    ),
});

export const removeOpening = (id: string): Command => ({
  name: "removeOpening",
  run: (project) =>
    updateActivePlan(project, (plan) => withOpening(plan, id, () => null)),
});

const flipOrder: Pick<Opening, "hinge" | "swing">[] = [
  { hinge: "left", swing: "inside" },
  { hinge: "right", swing: "inside" },
  { hinge: "right", swing: "outside" },
  { hinge: "left", swing: "outside" },
];

export const flipOpening = (id: string): Command => ({
  name: "flipOpening",
  run: (project) =>
    updateActivePlan(project, (plan) =>
      withOpening(plan, id, (opening) => {
        const index = flipOrder.findIndex(
          (state) =>
            state.hinge === opening.hinge && state.swing === opening.swing,
        );
        return { ...opening, ...flipOrder[(index + 1) % flipOrder.length]! };
      }),
    ),
});
