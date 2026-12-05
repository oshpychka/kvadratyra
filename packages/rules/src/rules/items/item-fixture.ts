import { findFurnitureType } from "@kvadratura/catalog";
import {
  activePlan,
  addItem,
  addWallSegment,
  createProject,
  firstLevelId,
  type ItemDraft,
  type Point2,
  type Project,
  type WallProps,
} from "@kvadratura/model";

export const ROOM = { width: 4000, depth: 3000 };

const brick: WallProps = {
  kind: "partition",
  loadBearing: false,
  structureMaterial: "brick",
  thickness: 100,
  height: 2700,
};

export const emptyRoom = (props: Partial<WallProps> = {}): Project => {
  const base = createProject({ name: "Квартира", variantName: "Варіант 1" });
  const levelId = firstLevelId(activePlan(base));
  const corners: Point2[] = [
    { x: 0, y: 0 },
    { x: ROOM.width, y: 0 },
    { x: ROOM.width, y: ROOM.depth },
    { x: 0, y: ROOM.depth },
  ];
  return corners.reduce(
    (project, corner, index) =>
      addWallSegment(levelId, corner, corners[(index + 1) % 4]!, {
        ...brick,
        ...props,
      }).run(project),
    base,
  );
};

export const wallAtTop = (project: Project) => {
  const plan = activePlan(project);
  return Object.values(plan.walls).find(
    (wall) =>
      plan.nodes[wall.startNodeId]!.y === 0 &&
      plan.nodes[wall.endNodeId]!.y === 0,
  )!.id;
};

export const put = (
  project: Project,
  id: string,
  catalogId: string,
  x: number,
  y: number,
  patch: Partial<ItemDraft> = {},
): Project => {
  const type = findFurnitureType(catalogId)!;
  return addItem({
    id,
    levelId: firstLevelId(activePlan(project)),
    catalogId,
    position: { x, y, z: 0 },
    rotation: 0,
    mirrored: false,
    size: { ...type.size },
    host: { kind: "floor" },
    parts: {},
    locked: false,
    groupId: null,
    product: null,
    ...patch,
  }).run(project);
};
