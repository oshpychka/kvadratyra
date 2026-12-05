import { describe, expect, it } from "vitest";
import { createProject } from "../create-project";
import { activePlan, firstLevelId } from "../plan";
import type { Project } from "../schema/project";
import { addItem, removeItem, updateItem, type ItemDraft } from "./items";
import { addWallSegment } from "./wall-segments";
import { removeWall } from "./walls";

const base = () =>
  createProject({ name: "Квартира", variantName: "Варіант 1" });

const draft = (project: Project, patch: Partial<ItemDraft>): ItemDraft => ({
  levelId: firstLevelId(activePlan(project)),
  catalogId: "table.dining",
  position: { x: 1000, y: 1000, z: 0 },
  rotation: 0,
  mirrored: false,
  size: { width: 1400, depth: 800, height: 750 },
  host: { kind: "floor" },
  parts: {},
  locked: false,
  groupId: null,
  product: null,
  ...patch,
});

const withTableAndVase = () => {
  const empty = base();
  const table = addItem(draft(empty, { id: "table" })).run(empty);
  return addItem(
    draft(table, {
      id: "vase",
      catalogId: "vase.round",
      position: { x: 1100, y: 900, z: 750 },
      host: { kind: "item", itemId: "table" },
    }),
  ).run(table);
};

describe("item commands", () => {
  it("moves things standing on an item together with it", () => {
    const moved = updateItem("table", {
      position: { x: 1500, y: 1200, z: 0 },
    }).run(withTableAndVase());
    expect(activePlan(moved).items.vase?.position).toEqual({
      x: 1600,
      y: 1100,
      z: 750,
    });
  });

  it("turns and lifts things together with their support", () => {
    const turned = updateItem("table", {
      rotation: 90,
      size: { width: 1400, depth: 800, height: 900 },
    }).run(withTableAndVase());
    const vase = activePlan(turned).items.vase;
    expect(vase?.position).toEqual({ x: 1100, y: 1100, z: 900 });
    expect(vase?.rotation).toBe(90);
  });

  it("puts things on the floor when their support is removed", () => {
    const vase = activePlan(removeItem("table").run(withTableAndVase())).items
      .vase;
    expect(vase?.host).toEqual({ kind: "floor" });
    expect(vase?.position.z).toBe(0);
  });

  it("refuses a missing host and putting an item on itself", () => {
    const project = withTableAndVase();
    expect(
      updateItem("table", { host: { kind: "item", itemId: "table" } }).run(
        project,
      ),
    ).toBe(project);
    const empty = base();
    expect(
      addItem(draft(empty, { host: { kind: "item", itemId: "nothing" } })).run(
        empty,
      ),
    ).toBe(empty);
  });

  it("removes wall hung items together with the wall", () => {
    const empty = base();
    const walled = addWallSegment(
      firstLevelId(activePlan(empty)),
      { x: 0, y: 0 },
      { x: 3000, y: 0 },
      {
        kind: "partition",
        loadBearing: false,
        structureMaterial: "drywall",
        thickness: 100,
        height: 2700,
      },
    ).run(empty);
    const wallId = Object.keys(activePlan(walled).walls)[0]!;
    const hung = addItem(
      draft(walled, {
        id: "picture",
        catalogId: "picture.landscape",
        host: { kind: "wall", wallId },
      }),
    ).run(walled);
    expect(
      activePlan(removeWall(wallId).run(hung)).items.picture,
    ).toBeUndefined();
  });
});
