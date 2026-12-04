import { createBoxProject } from "@kvadratura/catalog";
import { describe, expect, it } from "vitest";
import { loadLastProject, saveProject } from "./project-db";

describe("project storage", () => {
  it("restores the last saved project", async () => {
    expect(await loadLastProject()).toBeNull();
    const first = createBoxProject({
      projectName: "Перша",
      variantName: "Варіант 1",
    });
    const second = createBoxProject({
      projectName: "Друга",
      variantName: "Варіант 1",
    });
    await saveProject(first);
    await saveProject(second);
    expect(await loadLastProject()).toEqual(second);
  });
});
