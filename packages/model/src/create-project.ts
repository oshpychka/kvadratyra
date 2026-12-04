import { createId, emptyPlan } from "./plan";
import { FORMAT_VERSION, type Project } from "./schema/project";

export const DEFAULT_CEILING_HEIGHT = 2700;

type ProjectDraft = {
  name: string;
  variantName: string;
  objectType?: Project["objectType"];
  now?: Date;
};

export const createProject = ({
  name,
  variantName,
  objectType = "apartment",
  now = new Date(),
}: ProjectDraft): Project => {
  const variantId = createId();
  const timestamp = now.toISOString();
  return {
    formatVersion: FORMAT_VERSION,
    id: createId(),
    name,
    objectType,
    createdAt: timestamp,
    updatedAt: timestamp,
    settings: {
      ceilingHeight: DEFAULT_CEILING_HEIGHT,
      floor: null,
      floorsTotal: null,
      northAngle: 0,
      city: "kyiv",
    },
    residents: [],
    pets: [],
    variants: [
      { id: variantId, name: variantName, plan: emptyPlan(createId()) },
    ],
    activeVariantId: variantId,
    estimate: { lines: [] },
    dismissals: { findings: [], rules: [] },
  };
};
