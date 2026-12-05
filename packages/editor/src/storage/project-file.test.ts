import { describe, expect, it } from "vitest";
import { projectFileName } from "./project-file";

describe("projectFileName", () => {
  it("keeps the project name and adds the extension", () => {
    expect(projectFileName("Моя квартира")).toBe(
      "Моя квартира.kvadratura.json",
    );
  });

  it("drops characters that file systems refuse", () => {
    expect(projectFileName('Кухня: план/2 "фінал"')).toBe(
      "Кухня  план 2  фінал.kvadratura.json",
    );
  });

  it("falls back when the name is empty", () => {
    expect(projectFileName("  ")).toBe("project.kvadratura.json");
  });
});
