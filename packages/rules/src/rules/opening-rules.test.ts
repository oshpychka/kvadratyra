import { createBoxProject } from "@kvadratura/catalog";
import {
  activePlan,
  addOpening,
  addWallSegment,
  createProject,
  firstLevelId,
  FULL_CHANGE,
  type Opening,
  type Project,
} from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { doorInteriorInExterior } from "./door-interior-in-exterior";
import { doorNearCorner } from "./door-near-corner";
import { doorSwingClash } from "./door-swing-clash";
import { openingOutsideWall } from "./opening-outside-wall";
import { openingOverlap } from "./opening-overlap";

type Draft = Partial<Omit<Opening, "id" | "wallId">> & { wallId: string };

const place = (project: Project, draft: Draft) =>
  addOpening({
    catalogId: "door.swing",
    offset: 1000,
    width: 800,
    height: 2000,
    sillHeight: 0,
    hinge: "left",
    swing: "inside",
    sillDepth: null,
    sashes: [],
    ...draft,
  }).run(project);

const wallAt = (project: Project, y: number) => {
  const plan = activePlan(project);
  return Object.values(plan.walls).find(
    (wall) =>
      plan.nodes[wall.startNodeId]!.y === y &&
      plan.nodes[wall.endNodeId]!.y === y,
  )!.id;
};

const box = () =>
  createBoxProject({ projectName: "Квартира", variantName: "Варіант 1" });

const corridor = () => {
  const base = createProject({ name: "Квартира", variantName: "Варіант 1" });
  const levelId = firstLevelId(activePlan(base));
  const props = {
    kind: "partition" as const,
    loadBearing: false,
    structureMaterial: "drywall" as const,
    thickness: 100,
    height: 2700,
  };
  const first = addWallSegment(
    levelId,
    { x: 0, y: 0 },
    { x: 4000, y: 0 },
    props,
  ).run(base);
  return addWallSegment(
    levelId,
    { x: 0, y: 1000 },
    { x: 4000, y: 1000 },
    props,
  ).run(first);
};

const count = (
  rule: { check: typeof openingOverlap.check },
  project: Project,
) => rule.check(project, FULL_CHANGE).length;

describe("opening.outside-wall", () => {
  const project = corridor();
  const wallId = wallAt(project, 0);
  it("fires when an opening runs past the wall end", () => {
    expect(
      count(openingOutsideWall, place(project, { wallId, offset: 3500 })),
    ).toBe(1);
  });
  it("accepts an opening that fits", () => {
    expect(
      count(openingOutsideWall, place(project, { wallId, offset: 1000 })),
    ).toBe(0);
  });
  it("accepts an opening that ends exactly at the wall end", () => {
    expect(
      count(openingOutsideWall, place(project, { wallId, offset: 3200 })),
    ).toBe(0);
  });
});

describe("opening.overlap", () => {
  const project = corridor();
  const wallId = wallAt(project, 0);
  const other = wallAt(project, 1000);
  it("fires for openings that overlap on one wall", () => {
    const both = place(place(project, { wallId }), { wallId, offset: 1500 });
    expect(count(openingOverlap, both)).toBe(1);
  });
  it("accepts openings that only touch", () => {
    const both = place(place(project, { wallId }), { wallId, offset: 1800 });
    expect(count(openingOverlap, both)).toBe(0);
  });
  it("ignores openings on different walls", () => {
    const both = place(place(project, { wallId }), { wallId: other });
    expect(count(openingOverlap, both)).toBe(0);
  });
});

describe("door.interior-in-exterior", () => {
  it("fires for an interior door in an exterior wall", () => {
    const project = box();
    expect(
      count(
        doorInteriorInExterior,
        place(project, { wallId: wallAt(project, 0) }),
      ),
    ).toBe(1);
  });
  it("accepts an entrance door in an exterior wall", () => {
    const project = box();
    const placed = place(project, {
      wallId: wallAt(project, 0),
      catalogId: "door.entrance",
    });
    expect(count(doorInteriorInExterior, placed)).toBe(0);
  });
  it("accepts an interior door in a partition", () => {
    const project = corridor();
    expect(
      count(
        doorInteriorInExterior,
        place(project, { wallId: wallAt(project, 0) }),
      ),
    ).toBe(0);
  });
});

describe("door.near-corner", () => {
  const project = box();
  const wallId = wallAt(project, 0);
  it("warns when the trim will not fit next to the corner", () => {
    expect(count(doorNearCorner, place(project, { wallId, offset: 200 }))).toBe(
      1,
    );
  });
  it("accepts exactly 10 cm from the wall face", () => {
    expect(count(doorNearCorner, place(project, { wallId, offset: 250 }))).toBe(
      0,
    );
  });
  it("ignores a straight continuation of the wall", () => {
    const base = createProject({ name: "Квартира", variantName: "Варіант 1" });
    const levelId = firstLevelId(activePlan(base));
    const props = {
      kind: "partition" as const,
      loadBearing: false,
      structureMaterial: "drywall" as const,
      thickness: 100,
      height: 2700,
    };
    const first = addWallSegment(
      levelId,
      { x: 0, y: 0 },
      { x: 2000, y: 0 },
      props,
    ).run(base);
    const split = addWallSegment(
      levelId,
      { x: 2000, y: 0 },
      { x: 4000, y: 0 },
      props,
    ).run(first);
    const plan = activePlan(split);
    const left = Object.values(plan.walls).find(
      (wall) =>
        Math.max(
          plan.nodes[wall.startNodeId]!.x,
          plan.nodes[wall.endNodeId]!.x,
        ) === 2000,
    )!;
    expect(
      count(doorNearCorner, place(split, { wallId: left.id, offset: 1150 })),
    ).toBe(0);
  });
  it("ignores a free wall end", () => {
    const free = corridor();
    expect(
      count(
        doorNearCorner,
        place(free, { wallId: wallAt(free, 0), offset: 0 }),
      ),
    ).toBe(0);
  });
});

describe("door.swing-clash", () => {
  const project = corridor();
  const top = wallAt(project, 0);
  const bottom = wallAt(project, 1000);
  it("fires when doors swing into each other", () => {
    const both = place(place(project, { wallId: top }), {
      wallId: bottom,
      swing: "outside",
    });
    expect(count(doorSwingClash, both)).toBe(1);
  });
  it("accepts doors that swing away from each other", () => {
    const both = place(place(project, { wallId: top }), {
      wallId: bottom,
      swing: "inside",
    });
    expect(count(doorSwingClash, both)).toBe(0);
  });
  it("accepts facing doors that are far apart", () => {
    const both = place(place(project, { wallId: top }), {
      wallId: bottom,
      swing: "outside",
      offset: 2500,
    });
    expect(count(doorSwingClash, both)).toBe(0);
  });
});
