import type { Plan, Project } from "./schema/project";
import { emptyCameraPath } from "./schema/camera-path";

export const createId = () => crypto.randomUUID();

export const emptyPlan = (levelId: string): Plan => ({
  levels: { [levelId]: { id: levelId, name: "1", elevation: 0 } },
  nodes: {},
  walls: {},
  openings: {},
  rooms: {},
  items: {},
  lights: {},
  cameraPath: emptyCameraPath(),
});

export const activePlan = (project: Project): Plan => {
  const variant = project.variants.find(
    (entry) => entry.id === project.activeVariantId,
  );
  if (!variant) throw new Error(`Variant ${project.activeVariantId} not found`);
  return variant.plan;
};

export const updateActivePlan = (
  project: Project,
  update: (plan: Plan) => Plan,
): Project => {
  const current = activePlan(project);
  const next = update(current);
  if (next === current) return project;
  return {
    ...project,
    variants: project.variants.map((variant) =>
      variant.id === project.activeVariantId
        ? { ...variant, plan: next }
        : variant,
    ),
  };
};

export const firstLevelId = (plan: Plan): string => {
  const level = Object.values(plan.levels).sort(
    (a, b) => a.elevation - b.elevation,
  )[0];
  if (!level) throw new Error("Plan has no levels");
  return level.id;
};
