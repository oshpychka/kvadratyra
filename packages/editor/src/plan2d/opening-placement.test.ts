import { createBoxProject } from "@kvadratura/catalog";
import { activePlan, addOpening } from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { hitOpening, placeOnWall } from "./opening-placement";

const project = createBoxProject({
  projectName: "Квартира",
  variantName: "Варіант 1",
});
const plan = activePlan(project);

describe("placeOnWall", () => {
  it("centres the opening on the cursor and rounds to 1 cm", () => {
    const placement = placeOnWall(plan, { x: 2003, y: 40 }, 800, 50);
    expect(placement?.offset).toBe(1600);
  });

  it("keeps the opening inside the wall near its end", () => {
    const placement = placeOnWall(plan, { x: 3950, y: 0 }, 800, 50);
    expect(placement?.offset).toBe(3200);
  });

  it("picks the swing side from the cursor side of the wall", () => {
    const inside = placeOnWall(plan, { x: 2000, y: 100 }, 800, 50);
    const outside = placeOnWall(plan, { x: 2000, y: -100 }, 800, 50);
    expect(inside?.swing).not.toBe(outside?.swing);
  });

  it("returns nothing far from walls", () => {
    expect(placeOnWall(plan, { x: 2000, y: 2500 }, 800, 50)).toBeNull();
  });
});

describe("hitOpening", () => {
  it("finds an opening under the cursor", () => {
    const placement = placeOnWall(plan, { x: 2000, y: 0 }, 800, 50)!;
    const withDoor = activePlan(
      addOpening({
        id: "door",
        catalogId: "door.entrance",
        wallId: placement.wallId,
        offset: placement.offset,
        width: 800,
        height: 2050,
        sillHeight: 0,
        hinge: "left",
        swing: "inside",
        sillDepth: null,
        sashes: [],
      }).run(project),
    );
    expect(hitOpening(withDoor, { x: 2000, y: 20 }, 50)).toBe("door");
    expect(hitOpening(withDoor, { x: 3000, y: 0 }, 50)).toBeNull();
  });
});
