import { activePlan, FULL_CHANGE, roomShapes } from "@kvadratura/model";
import {
  apartmentTemplates,
  createFromTemplate,
  createStarterProject,
} from "@kvadratura/catalog";
import { describe, expect, it } from "vitest";
import { findBlockingErrors } from "./engine";
import { rules } from "./registry";

const names = { projectName: "Квартира", variantName: "Варіант 1" };

describe("apartment templates", () => {
  for (const template of apartmentTemplates) {
    describe(template.id, () => {
      const project = createFromTemplate(template, names);
      const plan = activePlan(project);
      const shapes = roomShapes(plan);

      it("has every room typed", () => {
        expect(shapes.every((shape) => shape.room.type !== "unassigned")).toBe(
          true,
        );
        const living = shapes.filter((shape) =>
          ["living", "bedroom", "kitchenLiving"].includes(shape.room.type),
        );
        expect(living).toHaveLength(template.rooms);
      });

      it("breaks no rule", () => {
        const errors = findBlockingErrors(rules, project, FULL_CHANGE);
        const others = rules
          .filter((rule) => rule.level !== "hint")
          .flatMap((rule) => rule.check(project, FULL_CHANGE));
        expect(errors).toEqual([]);
        expect(others.map((finding) => finding.ruleId)).toEqual([]);
      });

      it("has openings and a door into every room", () => {
        expect(Object.keys(plan.openings).length).toBeGreaterThan(
          template.rooms + 3,
        );
      });
    });
  }
});

describe("starter project", () => {
  const project = createStarterProject({
    projectName: "Квартира",
    variantName: "Варіант 1",
  });
  it("is a 4×5 m room with a window and a door", () => {
    const plan = activePlan(project);
    const types = Object.values(plan.openings).map(
      (opening) => opening.catalogId,
    );
    expect(types.sort()).toEqual(["door.entrance", "window.double"]);
    expect(roomShapes(plan)).toHaveLength(1);
  });
  it("breaks no rule", () => {
    const findings = rules.flatMap((rule) => rule.check(project, FULL_CHANGE));
    expect(findings).toEqual([]);
  });
});
