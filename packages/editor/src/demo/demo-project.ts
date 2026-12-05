import { apartmentTemplates, createFromTemplate } from "@kvadratura/catalog";
import {
  activePlan,
  addItem,
  addLight,
  createFinish,
  updateSettings,
  type Item,
  type Project,
} from "@kvadratura/model";
import { draftItem, draftLight } from "../plan2d/new-entities";

const partOverrides: Record<string, Item["parts"]> = {
  "table.dining": { top: createFinish("walnut") },
};

type Placement = readonly [
  catalogId: string,
  x: number,
  y: number,
  rotation?: number,
];

const furniture: readonly Placement[] = [
  ["rug", 2300, 1800],
  ["sofa.triple", 450, 1700],
  ["table.coffee", 1900, 1700],
  ["tv.stand", 5000, 1700],
  ["armchair.lounge", 3900, 3000, 180],
  ["plant", 4800, 500],
  ["bed.double", 8500, 1900],
  ["nightstand", 9000, 650],
  ["nightstand", 9000, 3150],
  ["wardrobe", 5750, 1200],
  ["fridge", 9000, 4150],
  ["kitchen.sink", 9000, 4850],
  ["stove.electric", 9000, 5550],
  ["table.dining", 6900, 5000],
  ["chair", 6500, 5760, 180],
  ["chair", 7300, 5760, 180],
  ["bathtub", 4200, 6250],
  ["toilet", 3350, 5400],
  ["vanity", 5050, 5450],
  ["wardrobe", 1700, 6250],
];

const lights: readonly Placement[] = [
  ["light.chandelier", 2700, 1900],
  ["light.pendant", 7400, 1900],
  ["light.pendant", 6700, 5300],
  ["light.spot", 4200, 5800],
  ["light.spot", 1500, 5200],
];

const DEMO_FLOOR = 9;
const DEMO_FLOORS = 16;

const placeAll = (project: Project) => {
  let next = project;
  for (const [catalogId, x, y, rotation] of furniture) {
    const draft = draftItem(activePlan(next), catalogId, { x, y });
    if (draft)
      next = addItem({
        ...draft,
        rotation: rotation ?? draft.rotation,
        parts: partOverrides[catalogId] ?? draft.parts,
      }).run(next);
  }
  for (const [catalogId, x, y] of lights) {
    const draft = draftLight(activePlan(next), next.settings, catalogId, {
      x,
      y,
    });
    if (draft) next = addLight(draft).run(next);
  }
  return next;
};

export const createDemoProject = (names: {
  projectName: string;
  variantName: string;
}): Project => {
  const template = apartmentTemplates.find(({ id }) => id === "new-build-2");
  if (!template) throw new Error("Demo template is missing");
  const project = updateSettings({
    floor: DEMO_FLOOR,
    floorsTotal: DEMO_FLOORS,
  }).run(createFromTemplate(template, names));
  return placeAll(project);
};
