import { activePlan, projectSchema } from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { canUse } from "./features";
import { licenseEntrySchema, licenses } from "./licenses";
import {
  isMaterialAllowed,
  materialSchema,
  materials,
  parquetTextures,
} from "./materials";
import { ruleParams, ruleSourceSchema } from "./rule-params";
import { BOX_DEPTH, BOX_WIDTH, createBoxProject } from "./templates/box";

describe("catalog", () => {
  it("has valid and unique materials", () => {
    for (const material of materials)
      expect(materialSchema.safeParse(material).success).toBe(true);
    expect(new Set(materials.map((material) => material.id)).size).toBe(
      materials.length,
    );
  });

  it("checks material and surface compatibility", () => {
    expect(isMaterialAllowed("laminate", "floor")).toBe(true);
    expect(isMaterialAllowed("laminate", "wall")).toBe(false);
    expect(isMaterialAllowed("wallpaper", "floor")).toBe(false);
    expect(isMaterialAllowed("unknown", "wall")).toBe(false);
  });

  it("gives every rule threshold a source", () => {
    for (const entry of Object.values(ruleParams)) {
      expect(ruleSourceSchema.safeParse(entry.source).success).toBe(true);
    }
  });

  it("records a license for every asset", () => {
    for (const entry of licenses)
      expect(licenseEntrySchema.safeParse(entry).success).toBe(true);
  });

  it("keeps everything free while the paywall is off", () => {
    expect(canUse("drawingsPdf", "free", false)).toBe(true);
    expect(canUse("drawingsPdf", "free", true)).toBe(false);
    expect(canUse("snapshot4k", "free", true)).toBe(true);
  });

  it("builds a closed 4 by 5 metre box", () => {
    const project = createBoxProject({
      projectName: "Коробка",
      variantName: "Варіант 1",
    });
    expect(projectSchema.safeParse(project).success).toBe(true);
    const plan = activePlan(project);
    const walls = Object.values(plan.walls);
    expect(walls).toHaveLength(4);
    expect(Object.keys(plan.nodes)).toHaveLength(4);
    const xs = Object.values(plan.nodes).map((node) => node.x);
    const ys = Object.values(plan.nodes).map((node) => node.y);
    expect(Math.max(...xs)).toBe(BOX_WIDTH);
    expect(Math.max(...ys)).toBe(BOX_DEPTH);
    expect(
      walls.every((wall) => wall.height === project.settings.ceilingHeight),
    ).toBe(true);
  });
});

describe("textures", () => {
  it("has a license entry for every texture", () => {
    const textureIds = [
      ...materials.flatMap((material) => [
        ...(material.texture ? [material.texture.id] : []),
        ...(material.detail ? [material.detail.id] : []),
      ]),
      ...Object.values(parquetTextures).map((texture) => texture.id),
    ];
    for (const id of textureIds)
      expect(licenses.some((entry) => entry.id === `texture.${id}`)).toBe(true);
  });
});
