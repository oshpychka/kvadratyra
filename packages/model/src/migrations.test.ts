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
    expect(project.variants[0]?.plan.walls["w-1"]?.thickness).toBe(300);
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
