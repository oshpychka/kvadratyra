import { describe, expect, it } from "vitest";
import fixture from "./fixtures/project-v1.json";
import { createProject } from "./create-project";
import {
  MAX_PROJECT_FILE_BYTES,
  parseProjectFile,
  ProjectFileError,
} from "./migrations";
import { projectSchema } from "./schema/project";

const reasonOf = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    return error instanceof ProjectFileError ? error.reason : "other";
  }
  return "none";
};

describe("parseProjectFile", () => {
  it("opens a saved version 1 file", () => {
    const project = parseProjectFile(JSON.stringify(fixture));
    expect(project.name).toBe("Квартира на Оболоні");
    expect(project.formatVersion).toBe(4);
    expect(project.variants[0]?.plan.cameraPath).toEqual({
      points: [],
      speed: 700,
    });
    expect(project.variants[0]?.plan.walls["w-1"]?.thickness).toBe(300);
  });

  it("fills version 2 defaults when migrating from version 1", () => {
    const plan = parseProjectFile(JSON.stringify(fixture)).variants[0]!.plan;
    const room = Object.values(plan.rooms)[0];
    const opening = Object.values(plan.openings)[0];
    const finish = Object.values(plan.walls).find(
      (wall) => wall.finishLeft,
    )?.finishLeft;
    expect(room?.ceiling.kind).toBe("flat");
    expect(room?.baseboard?.height).toBe(80);
    expect(opening?.sashes).toEqual([]);
    expect(finish?.pattern).toBe("straight");
  });

  it("places old items on the floor and old lights on the ceiling", () => {
    const created = createProject({
      name: "Квартира",
      variantName: "Варіант 1",
    });
    const plan = created.variants[0]!.plan;
    const levelId = Object.keys(plan.levels)[0]!;
    const raw = {
      ...created,
      formatVersion: 2,
      variants: [
        {
          ...created.variants[0],
          plan: {
            ...plan,
            items: {
              sofa: {
                id: "sofa",
                levelId,
                catalogId: "sofa.straight",
                position: { x: 1000, y: 1000, z: 0 },
                rotation: 0,
                mirrored: false,
                size: { width: 2000, depth: 900, height: 800 },
                parts: {},
                locked: false,
                groupId: null,
                product: null,
              },
            },
            lights: {
              lamp: {
                id: "lamp",
                levelId,
                catalogId: "light.chandelier",
                position: { x: 1000, y: 1000, z: 2400 },
                lumens: 1600,
                colorTemperature: 3000,
                color: null,
                on: true,
                groupId: null,
              },
            },
          },
        },
      ],
    };
    const migrated = parseProjectFile(JSON.stringify(raw)).variants[0]!.plan;
    expect(migrated.items.sofa?.host).toEqual({ kind: "floor" });
    expect(migrated.lights.lamp?.host).toEqual({ kind: "ceiling" });
    expect(migrated.lights.lamp?.points).toEqual([]);
  });

  it("accepts a freshly created project", () => {
    const project = createProject({
      name: "Нова квартира",
      variantName: "Варіант 1",
    });
    expect(projectSchema.safeParse(project).success).toBe(true);
    expect(parseProjectFile(JSON.stringify(project))).toEqual(project);
  });

  it("rejects files from a newer format", () => {
    expect(
      reasonOf(() =>
        parseProjectFile(JSON.stringify({ ...fixture, formatVersion: 99 })),
      ),
    ).toBe("unknownVersion");
  });

  it("rejects broken json and foreign objects", () => {
    expect(reasonOf(() => parseProjectFile("{"))).toBe("notJson");
    expect(reasonOf(() => parseProjectFile("[1,2]"))).toBe("invalid");
  });

  it("rejects unknown fields", () => {
    const text = JSON.stringify({ ...fixture, injected: "<script>" });
    expect(reasonOf(() => parseProjectFile(text))).toBe("invalid");
  });

  it("rejects fractional millimetres", () => {
    const broken = structuredClone(fixture);
    broken.variants[0]!.plan.nodes["n-2"]!.x = 4000.5;
    expect(reasonOf(() => parseProjectFile(JSON.stringify(broken)))).toBe(
      "invalid",
    );
  });

  it("rejects oversized files before parsing", () => {
    const text = " ".repeat(MAX_PROJECT_FILE_BYTES + 1);
    expect(reasonOf(() => parseProjectFile(text))).toBe("tooLarge");
  });
});
