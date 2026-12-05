import { createBoxProject } from "@kvadratura/catalog";
import { activePlan, addItem, type Plan } from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { loneMember, membersInBox, toggleMember } from "./marquee";
import { draftItem } from "./new-entities";

const furnished = () => {
  const project = createBoxProject({
    projectName: "Квартира",
    variantName: "Варіант 1",
  });
  const plan = activePlan(project);
  const draft = draftItem(plan, "wardrobe", { x: 2000, y: 2500 })!;
  return activePlan(addItem({ ...draft, id: "wardrobe" }).run(project));
};

const bounds = (plan: Plan) => {
  const xs = Object.values(plan.nodes).map((node) => node.x);
  const ys = Object.values(plan.nodes).map((node) => node.y);
  return {
    from: { x: Math.min(...xs) - 10, y: Math.min(...ys) - 10 },
    to: { x: Math.max(...xs) + 10, y: Math.max(...ys) + 10 },
  };
};

describe("marquee", () => {
  it("takes the whole room with its furniture", () => {
    const plan = furnished();
    const group = membersInBox(plan, bounds(plan));
    expect(group.wallIds).toHaveLength(Object.keys(plan.walls).length);
    expect(group.itemIds).toEqual(["wardrobe"]);
  });

  it("leaves out what only partly fits", () => {
    const plan = furnished();
    const wardrobe = plan.items.wardrobe!;
    const group = membersInBox(plan, {
      from: { x: wardrobe.position.x - 10, y: wardrobe.position.y - 10 },
      to: { x: wardrobe.position.x + 10000, y: wardrobe.position.y + 10000 },
    });
    expect(group.itemIds).toEqual([]);
    expect(group.wallIds).toEqual([]);
  });

  it("drops back to a single selection when one member is left", () => {
    const plan = furnished();
    const group = membersInBox(plan, bounds(plan));
    const lone = group.wallIds.reduce(
      (current, id) => toggleMember(current, { kind: "wall", id }),
      group,
    );
    expect(loneMember(lone)).toEqual({ kind: "item", id: "wardrobe" });
  });
});
