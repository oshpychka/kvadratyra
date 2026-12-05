import { describe, expect, it } from "vitest";
import { createProject } from "../create-project";
import { activePlan, firstLevelId } from "../plan";
import type { Project } from "../schema/project";
import {
  groupOrigin,
  moveGroup,
  removeGroup,
  rotateGroup,
  type Group,
} from "./group";
import { addItem, type ItemDraft } from "./items";
import { addOpening } from "./openings";
import { addWallSegment, type WallProps } from "./wall-segments";

const props: WallProps = {
  kind: "partition",
  loadBearing: false,
  structureMaterial: "drywall",
  thickness: 100,
  height: 2700,
};

const item = (project: Project, patch: Partial<ItemDraft>): ItemDraft => ({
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

const scene = () => {
  let project = createProject({ name: "Квартира", variantName: "Варіант 1" });
  const level = firstLevelId(activePlan(project));
  project = addWallSegment(level, { x: 0, y: 0 }, { x: 3000, y: 0 }, props).run(
    project,
  );
  const wallId = Object.keys(activePlan(project).walls)[0]!;
  project = addOpening({
    id: "door",
    wallId,
    catalogId: "door.interior",
    offset: 1000,
    width: 800,
    height: 2000,
    sillHeight: 0,
    hinge: "left",
    swing: "inside",
    sillDepth: null,
    sashes: [],
  }).run(project);
  project = addItem(item(project, { id: "table" })).run(project);
  project = addItem(
    item(project, {
      id: "vase",
      catalogId: "vase.round",
      position: { x: 1100, y: 900, z: 750 },
      host: { kind: "item", itemId: "table" },
    }),
  ).run(project);
  return { project, wallId };
};

const everything = (wallId: string): Group => ({
  wallIds: [wallId],
  openingIds: ["door"],
  itemIds: ["table"],
  lightIds: [],
});

describe("group commands", () => {
  it("moves walls and furniture together", () => {
    const { project, wallId } = scene();
    const origin = groupOrigin(activePlan(project), everything(wallId));
    const plan = activePlan(moveGroup(origin, { x: 500, y: 200 }).run(project));
    const wall = plan.walls[wallId]!;
    expect(plan.nodes[wall.startNodeId]).toMatchObject({ x: 500, y: 200 });
    expect(plan.nodes[wall.endNodeId]).toMatchObject({ x: 3500, y: 200 });
    expect(plan.items.table!.position).toEqual({ x: 1500, y: 1200, z: 0 });
    expect(plan.openings.door!.offset).toBe(1000);
  });

  it("takes along what stands on a moved item", () => {
    const { project } = scene();
    const group: Group = {
      wallIds: [],
      openingIds: [],
      itemIds: ["table"],
      lightIds: [],
    };
    const origin = groupOrigin(activePlan(project), group);
    const plan = activePlan(moveGroup(origin, { x: -300, y: 0 }).run(project));
    expect(plan.items.vase!.position).toEqual({ x: 800, y: 900, z: 750 });
  });

  it("turns the group a quarter around its middle", () => {
    const { project, wallId } = scene();
    const origin = groupOrigin(activePlan(project), everything(wallId));
    const plan = activePlan(rotateGroup(origin, true).run(project));
    const wall = plan.walls[wallId]!;
    const start = plan.nodes[wall.startNodeId]!;
    const end = plan.nodes[wall.endNodeId]!;
    expect(start.x).toBe(end.x);
    expect(Math.abs(end.y - start.y)).toBe(3000);
    expect(plan.items.table!.rotation).toBe(90);
    expect(plan.items.vase!.rotation).toBe(90);
  });

  it("removes everything in one step", () => {
    const { project, wallId } = scene();
    const plan = activePlan(removeGroup(everything(wallId)).run(project));
    expect(plan.walls).toEqual({});
    expect(plan.openings).toEqual({});
    expect(plan.items.table).toBeUndefined();
    expect(plan.items.vase!.host).toEqual({ kind: "floor" });
  });
});
