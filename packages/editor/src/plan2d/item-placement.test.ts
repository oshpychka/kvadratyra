import { createBoxProject } from "@kvadratura/catalog";
import { activePlan, addItem, type Plan } from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { draftItem } from "./new-entities";

const boxPlan = () =>
  activePlan(
    createBoxProject({ projectName: "Квартира", variantName: "Варіант 1" }),
  );

const innerTop = (plan: Plan) => {
  const top = Math.min(...Object.values(plan.nodes).map((node) => node.y));
  const wall = Object.values(plan.walls).find(
    (candidate) =>
      plan.nodes[candidate.startNodeId]!.y === top &&
      plan.nodes[candidate.endNodeId]!.y === top,
  )!;
  return top + wall.thickness / 2;
};

describe("item placement", () => {
  it("pulls a wardrobe to the wall with its back to it", () => {
    const plan = boxPlan();
    const top = innerTop(plan);
    const draft = draftItem(plan, "wardrobe", { x: 2000, y: top + 400 })!;
    expect(draft.host).toEqual({ kind: "floor" });
    expect(draft.rotation).toBe(0);
    expect(draft.position.y - draft.size.depth / 2).toBe(top);
  });

  it("keeps a nightstand clear of a wall with an odd thickness", () => {
    const project = createBoxProject({
      projectName: "Квартира",
      variantName: "Варіант 1",
    });
    const plan = activePlan(project);
    const left = Math.min(...Object.values(plan.nodes).map((node) => node.x));
    const walls = Object.fromEntries(
      Object.entries(plan.walls).map(([id, wall]) => [
        id,
        { ...wall, thickness: 125 },
      ]),
    );
    const odd = { ...plan, walls };
    const draft = draftItem(odd, "nightstand", { x: left + 300, y: 2503 })!;
    expect(draft.rotation).toBe(270);
    expect(draft.position.x - draft.size.depth / 2).toBeGreaterThanOrEqual(
      left + 62.5 - 1,
    );
    expect(draft.position.y % 10).toBe(0);
  });

  it("hangs a picture on the nearest wall at its height", () => {
    const plan = boxPlan();
    const draft = draftItem(plan, "picture.landscape", {
      x: 2000,
      y: innerTop(plan) + 200,
    })!;
    expect(draft.host.kind).toBe("wall");
    expect(draft.position.z).toBeGreaterThan(1000);
  });

  it("puts a vase on a table under the cursor", () => {
    const plan = boxPlan();
    const table = draftItem(plan, "table.dining", { x: 2000, y: 2500 })!;
    const withTable = addItem({ ...table, id: "table" }).run(
      createBoxProject({ projectName: "Квартира", variantName: "Варіант 1" }),
    );
    const vase = draftItem(activePlan(withTable), "vase.round", {
      x: table.position.x,
      y: table.position.y,
    })!;
    expect(vase.host).toEqual({ kind: "item", itemId: "table" });
    expect(vase.position.z).toBe(table.size.height);
  });
});
