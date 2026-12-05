import {
  activePlan,
  addOpening,
  FULL_CHANGE,
  swingLeaves,
  sweepPolygon,
  updateSettings,
  type Project,
} from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import type { Rule } from "../../types";
import { placedOpenings } from "../placed-openings";
import { bedNearWindowOrRadiator } from "./bed-near-window-or-radiator";
import { doorBlockedByItem } from "./door-blocked-by-item";
import { fridgeNearStove } from "./fridge-near-stove";
import { heavyOnDrywall } from "./heavy-on-drywall";
import { itemAboveCeiling } from "./item-above-ceiling";
import { itemCollision } from "./item-collision";
import { emptyRoom, put, wallAtTop } from "./item-fixture";
import { itemFrontBlocked } from "./item-front-blocked";
import { itemNarrowPassage } from "./item-narrow-passage";
import { itemNonStandardSize } from "./item-non-standard-size";

const count = (rule: Rule, project: Project) =>
  rule.check(project, FULL_CHANGE).length;

describe("item.collision", () => {
  it("catches an item pushed into a wall", () => {
    expect(
      count(itemCollision, put(emptyRoom(), "a", "drawers", 2000, 200)),
    ).toBe(1);
  });
  it("accepts an item standing against the wall face", () => {
    expect(
      count(itemCollision, put(emptyRoom(), "a", "drawers", 2000, 275)),
    ).toBe(0);
  });
  it("accepts a turned nightstand flush with any wall", () => {
    const room = [
      { x: 2000, y: 2750, rotation: 180 },
      { x: 3750, y: 1500, rotation: 90 },
      { x: 250, y: 1500, rotation: 270 },
    ].reduce(
      (project, { x, y, rotation }, index) =>
        put(project, `n${index}`, "nightstand", x, y, { rotation }),
      emptyRoom(),
    );
    expect(count(itemCollision, room)).toBe(0);
  });
  it("catches two items in one place but ignores a rug and wall cabinets above", () => {
    const room = put(emptyRoom(), "a", "kitchen.base", 1000, 1000);
    expect(
      count(itemCollision, put(room, "b", "kitchen.base", 1300, 1000)),
    ).toBe(2);
    expect(count(itemCollision, put(room, "rug", "rug", 1000, 1000))).toBe(0);
    expect(
      count(
        itemCollision,
        put(room, "wall", "kitchen.wall", 1000, 1000, {
          position: { x: 1000, y: 1000, z: 1450 },
        }),
      ),
    ).toBe(0);
  });
});

describe("item.above-ceiling", () => {
  it("catches a wardrobe taller than the ceiling", () => {
    const room = put(emptyRoom(), "a", "wardrobe", 2000, 1500, {
      size: { width: 1200, depth: 600, height: 2800 },
    });
    expect(count(itemAboveCeiling, room)).toBe(1);
  });
  it("accepts a wardrobe exactly up to the ceiling", () => {
    const room = put(emptyRoom(), "a", "wardrobe", 2000, 1500, {
      size: { width: 1200, depth: 600, height: 2700 },
    });
    expect(count(itemAboveCeiling, room)).toBe(0);
  });
  it("reacts when the ceiling is lowered", () => {
    const room = put(emptyRoom(), "a", "wardrobe", 2000, 1500);
    const lowered = updateSettings({ ceilingHeight: 2300 }).run(room);
    expect(count(itemAboveCeiling, lowered)).toBe(1);
  });
});

describe("item.narrow-passage", () => {
  const facing = (gap: number) =>
    put(emptyRoom(), "sofa", "sofa.double", 2000, 3000 - 50 - 460 - gap);
  it("warns about 50 cm in front of a sofa", () => {
    expect(count(itemNarrowPassage, facing(500))).toBe(1);
  });
  it("accepts exactly 70 cm", () => {
    expect(count(itemNarrowPassage, facing(700))).toBe(0);
  });
  it("ignores furniture pushed right up to something", () => {
    expect(count(itemNarrowPassage, facing(100))).toBe(0);
  });
  it("does not treat a coffee table as a wall", () => {
    const room = put(emptyRoom(), "sofa", "sofa.double", 2000, 800);
    const table = put(room, "t", "table.coffee", 2000, 1980, {
      size: { width: 1200, depth: 600, height: 450 },
    });
    expect(count(itemNarrowPassage, table)).toBe(0);
  });
});

describe("item.front-blocked", () => {
  it("warns when wardrobe doors open into a bed", () => {
    const room = put(emptyRoom(), "w", "wardrobe", 2000, 350);
    expect(
      count(
        itemFrontBlocked,
        put(room, "bed", "bed.single", 2000, 1600, { rotation: 90 }),
      ),
    ).toBe(1);
  });
  it("accepts enough room in front of the doors", () => {
    const room = put(emptyRoom(), "w", "wardrobe", 2000, 350);
    expect(
      count(
        itemFrontBlocked,
        put(room, "bed", "bed.single", 2000, 2000, { rotation: 90 }),
      ),
    ).toBe(0);
  });
  it("ignores furniture without doors", () => {
    const room = put(emptyRoom(), "s", "shelving", 2000, 225);
    expect(count(itemFrontBlocked, put(room, "c", "chair", 2000, 500))).toBe(0);
  });
});

describe("kitchen.fridge-near-stove", () => {
  const kitchen = (stove: string, gap: number) =>
    put(
      put(emptyRoom(), "f", "fridge", 1000, 1000),
      "s",
      stove,
      1000 + 600 + gap,
      1000,
    );
  it("warns when a fridge is 10 cm from a gas stove", () => {
    expect(count(fridgeNearStove, kitchen("stove.gas", 100))).toBe(1);
  });
  it("accepts 30 cm from a gas stove", () => {
    expect(count(fridgeNearStove, kitchen("stove.gas", 300))).toBe(0);
  });
  it("uses 5 cm for an electric stove", () => {
    expect(count(fridgeNearStove, kitchen("stove.electric", 20))).toBe(1);
    expect(count(fridgeNearStove, kitchen("stove.electric", 50))).toBe(0);
  });
});

describe("item.heavy-on-drywall", () => {
  const hang = (project: Project, catalogId: string) =>
    put(project, "h", catalogId, 2000, 210, {
      host: { kind: "wall", wallId: wallAtTop(project) },
      position: { x: 2000, y: 210, z: 1450 },
    });
  it("warns about a wall cabinet on drywall", () => {
    expect(
      count(
        heavyOnDrywall,
        hang(emptyRoom({ structureMaterial: "drywall" }), "kitchen.wall"),
      ),
    ).toBe(1);
  });
  it("accepts a wall cabinet on brick", () => {
    expect(count(heavyOnDrywall, hang(emptyRoom(), "kitchen.wall"))).toBe(0);
  });
  it("ignores a picture on drywall", () => {
    expect(
      count(
        heavyOnDrywall,
        hang(emptyRoom({ structureMaterial: "drywall" }), "picture.landscape"),
      ),
    ).toBe(0);
  });
});

describe("bed.near-window-or-radiator", () => {
  const withWindow = (project: Project) =>
    addOpening({
      catalogId: "window.double",
      wallId: wallAtTop(project),
      offset: 1300,
      width: 1400,
      height: 1400,
      sillHeight: 850,
      hinge: "left",
      swing: "inside",
      sillDepth: null,
      sashes: [],
    });
  it("hints when the headboard is under a window", () => {
    const empty = emptyRoom();
    const room = withWindow(empty).run(empty);
    expect(
      count(bedNearWindowOrRadiator, put(room, "b", "bed.double", 2000, 1130)),
    ).toBe(1);
  });
  it("hints when a radiator is 20 cm away", () => {
    const room = put(emptyRoom(), "r", "radiator", 3900, 1500, {
      rotation: 90,
    });
    expect(
      count(bedNearWindowOrRadiator, put(room, "b", "bed.double", 3000, 1500)),
    ).toBe(1);
  });
  it("stays quiet against a blank wall", () => {
    expect(
      count(
        bedNearWindowOrRadiator,
        put(emptyRoom(), "b", "bed.double", 2000, 1130),
      ),
    ).toBe(0);
  });
});

describe("item.non-standard-size", () => {
  it("hints at a 30 cm deep wardrobe", () => {
    const room = put(emptyRoom(), "w", "wardrobe", 2000, 1500, {
      size: { width: 1200, depth: 300, height: 2400 },
    });
    expect(count(itemNonStandardSize, room)).toBe(1);
  });
  it("accepts the catalog size", () => {
    expect(
      count(itemNonStandardSize, put(emptyRoom(), "w", "wardrobe", 2000, 1500)),
    ).toBe(0);
  });
  it("accepts the edge of the range", () => {
    const room = put(emptyRoom(), "w", "wardrobe", 2000, 1500, {
      size: { width: 3600, depth: 450, height: 2900 },
    });
    expect(count(itemNonStandardSize, room)).toBe(0);
  });
});

describe("door.blocked-by-item", () => {
  const withDoor = () => {
    const room = emptyRoom();
    const project = addOpening({
      wallId: wallAtTop(room),
      catalogId: "door.swing",
      offset: 1000,
      width: 800,
      height: 2000,
      sillHeight: 0,
      hinge: "left",
      swing: "inside",
      sillDepth: null,
      sashes: [],
    }).run(room);
    const door = placedOpenings(activePlan(project))[0]!;
    const sweep = sweepPolygon(swingLeaves(door, door.type.sashes)[0]!);
    const middle = {
      x: Math.round(sweep.reduce((sum, p) => sum + p.x, 0) / sweep.length),
      y: Math.round(sweep.reduce((sum, p) => sum + p.y, 0) / sweep.length),
    };
    return { project, middle };
  };

  it("catches a chest of drawers in the door swing", () => {
    const { project, middle } = withDoor();
    expect(
      count(
        doorBlockedByItem,
        put(project, "a", "drawers", middle.x, middle.y),
      ),
    ).toBe(1);
  });
  it("accepts furniture away from the door", () => {
    const { project } = withDoor();
    expect(
      count(doorBlockedByItem, put(project, "a", "drawers", 3300, 2500)),
    ).toBe(0);
  });
  it("lets the door swing over a rug", () => {
    const { project, middle } = withDoor();
    expect(
      count(doorBlockedByItem, put(project, "a", "rug", middle.x, middle.y)),
    ).toBe(0);
  });
});
