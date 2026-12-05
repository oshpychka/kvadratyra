import { findFurnitureType, type FurnitureType } from "@kvadratura/catalog";
import {
  add,
  containsPoint,
  dot,
  normalize,
  scale,
  sub,
  type Vec,
} from "@kvadratura/geometry";
import {
  itemFootprint,
  rotationFacing,
  type Host,
  type Item,
  type Plan,
} from "@kvadratura/model";
import {
  faceDistance,
  nearestFace,
  wallFaces,
  type WallFace,
} from "./wall-faces";

const SNAP = 150;
const WALL_REACH = 600;
const GRID = 10;

export type Placement = {
  position: { x: number; y: number; z: number };
  rotation: number;
  host: Host;
};

type PlaceInput = {
  plan: Plan;
  type: FurnitureType;
  size: Item["size"];
  elevation: number;
  rotation: number;
  cursor: Vec;
  selfId: string | null;
};

const round = (point: Vec): Vec => ({
  x: Math.round(point.x / GRID) * GRID,
  y: Math.round(point.y / GRID) * GRID,
});

const exact = (point: Vec): Vec => ({
  x: Math.round(point.x),
  y: Math.round(point.y),
});

const alongGrid = (face: WallFace, point: Vec): Vec => {
  const direction = normalize(sub(face.b, face.a));
  const along = dot(sub(point, face.a), direction);
  return add(point, scale(direction, Math.round(along / GRID) * GRID - along));
};

const carriedBy = (plan: Plan, itemId: string, candidate: Item): boolean => {
  let host = candidate.host;
  for (let depth = 0; depth < 8 && host.kind === "item"; depth += 1) {
    if (host.itemId === itemId) return true;
    host = plan.items[host.itemId]?.host ?? { kind: "floor" };
  }
  return false;
};

export const hitItem = (plan: Plan, point: Vec, except: string | null = null) =>
  Object.values(plan.items)
    .filter(
      (item) => item.id !== except && containsPoint(itemFootprint(item), point),
    )
    .sort(
      (a, b) =>
        b.position.z - a.position.z ||
        a.size.width * a.size.depth - b.size.width * b.size.depth,
    )[0]?.id ?? null;

const surfaceUnder = (plan: Plan, point: Vec, selfId: string | null) =>
  Object.values(plan.items)
    .filter(
      (item) =>
        item.id !== selfId &&
        Boolean(findFurnitureType(item.catalogId)?.holds) &&
        !(selfId && carriedBy(plan, selfId, item)) &&
        containsPoint(itemFootprint(item), point),
    )
    .sort(
      (a, b) => b.position.z + b.size.height - (a.position.z + a.size.height),
    )[0];

const onWall = (faces: WallFace[], input: PlaceInput): Placement | null => {
  const hit = nearestFace(faces, input.cursor, WALL_REACH);
  if (!hit) return null;
  const direction = normalize(sub(hit.face.b, hit.face.a));
  const length = dot(sub(hit.face.b, hit.face.a), direction);
  const half = input.size.width / 2;
  const along = Math.min(
    Math.max(dot(sub(hit.foot, hit.face.a), direction), half),
    Math.max(half, length - half),
  );
  const center = add(
    add(hit.face.a, scale(direction, along)),
    scale(hit.face.normal, input.size.depth / 2),
  );
  return {
    position: { ...exact(alongGrid(hit.face, center)), z: input.elevation },
    rotation: rotationFacing(hit.face.normal),
    host: { kind: "wall", wallId: hit.face.wallId },
  };
};

const snapToCorner = (
  faces: WallFace[],
  main: WallFace,
  center: Vec,
  width: number,
) => {
  for (const face of faces) {
    if (Math.abs(dot(face.normal, main.normal)) > 0.01) continue;
    const gap = faceDistance(face, center) - width / 2;
    if (Math.abs(gap) > SNAP) continue;
    if (faceDistance(main, face.a) < -1 && faceDistance(main, face.b) < -1)
      continue;
    return sub(center, scale(face.normal, gap));
  }
  return center;
};

const onFloor = (
  faces: WallFace[],
  input: PlaceInput,
  position: Vec,
): Placement => {
  const hit =
    input.type.role === "rug"
      ? null
      : nearestFace(faces, position, input.size.depth / 2 + SNAP);
  if (!hit)
    return {
      position: { ...round(position), z: 0 },
      rotation: input.rotation,
      host: { kind: "floor" },
    };
  const center = alongGrid(
    hit.face,
    add(hit.foot, scale(hit.face.normal, input.size.depth / 2)),
  );
  return {
    position: {
      ...exact(snapToCorner(faces, hit.face, center, input.size.width)),
      z: 0,
    },
    rotation: rotationFacing(hit.face.normal),
    host: { kind: "floor" },
  };
};

export const placeItem = (input: PlaceInput): Placement | null => {
  const faces = wallFaces(input.plan);
  if (input.type.mount === "wall") return onWall(faces, input);
  if (input.type.mount === "surface") {
    const support = surfaceUnder(input.plan, input.cursor, input.selfId);
    if (support)
      return {
        position: {
          ...round(input.cursor),
          z: support.position.z + support.size.height,
        },
        rotation: input.rotation,
        host: { kind: "item", itemId: support.id },
      };
  }
  return onFloor(faces, input, input.cursor);
};
