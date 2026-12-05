import {
  findFurnitureType,
  findLightType,
  wallTypes,
} from "@kvadratura/catalog";
import type { Vec } from "@kvadratura/geometry";
import {
  firstLevelId,
  rotationFacing,
  type ItemDraft,
  type LightDraft,
  type Plan,
  type Settings,
  type WallKind,
  type WallProps,
} from "@kvadratura/model";
import { hitItem, placeItem } from "./item-placement";
import { nearestFace, wallFaces } from "./wall-faces";

const WALL_REACH = 600;
const GRID = 10;

const round = (value: number) => Math.round(value / GRID) * GRID;

export const draftItem = (
  plan: Plan,
  catalogId: string,
  cursor: Vec,
): ItemDraft | null => {
  const type = findFurnitureType(catalogId);
  if (!type) return null;
  const placement = placeItem({
    plan,
    type,
    size: type.size,
    elevation: type.elevation,
    rotation: 0,
    cursor,
    selfId: null,
  });
  if (!placement) return null;
  return {
    levelId: firstLevelId(plan),
    catalogId,
    size: { ...type.size },
    mirrored: false,
    parts: {},
    locked: false,
    groupId: null,
    product: null,
    ...placement,
  };
};

export const lightPlacement = (
  plan: Plan,
  settings: Settings,
  catalogId: string,
  cursor: Vec,
  selfId: string | null = null,
): Pick<LightDraft, "position" | "rotation" | "host"> | null => {
  const type = findLightType(catalogId);
  if (!type) return null;
  const at = { x: round(cursor.x), y: round(cursor.y) };
  if (type.host === "wall") {
    const hit = nearestFace(wallFaces(plan), cursor, WALL_REACH);
    if (!hit) return null;
    return {
      position: {
        x: round(hit.foot.x),
        y: round(hit.foot.y),
        z: type.elevation,
      },
      rotation: rotationFacing(hit.face.normal),
      host: { kind: "wall", wallId: hit.face.wallId },
    };
  }
  if (type.host === "item") {
    const supportId = hitItem(plan, cursor, selfId);
    const support = supportId ? plan.items[supportId] : undefined;
    if (support && findFurnitureType(support.catalogId)?.holds)
      return {
        position: { ...at, z: support.position.z + support.size.height },
        rotation: 0,
        host: { kind: "item", itemId: support.id },
      };
    return { position: { ...at, z: 0 }, rotation: 0, host: { kind: "floor" } };
  }
  if (type.host === "floor")
    return { position: { ...at, z: 0 }, rotation: 0, host: { kind: "floor" } };
  return {
    position: { ...at, z: settings.ceilingHeight },
    rotation: 0,
    host: { kind: "ceiling" },
  };
};

export const draftLight = (
  plan: Plan,
  settings: Settings,
  catalogId: string,
  cursor: Vec,
): LightDraft | null => {
  const type = findLightType(catalogId);
  const placement = lightPlacement(plan, settings, catalogId, cursor);
  if (!type || !placement) return null;
  const strip = type.kind === "ledStrip";
  return {
    levelId: firstLevelId(plan),
    catalogId,
    kind: type.kind,
    ...placement,
    points: strip
      ? [
          { ...placement.position, x: placement.position.x - 1000 },
          { ...placement.position, x: placement.position.x + 1000 },
        ]
      : [],
    lumens: type.lumens,
    colorTemperature: type.colorTemperature,
    color: strip ? "#ffd7a8" : null,
    on: true,
    groupId: null,
  };
};

export const newWallProps = (kind: WallKind, settings: Settings): WallProps => {
  const type = wallTypes[kind];
  return {
    kind: type.kind,
    loadBearing: type.loadBearing,
    structureMaterial: type.structureMaterial,
    thickness: type.thickness,
    height: settings.ceilingHeight,
  };
};
