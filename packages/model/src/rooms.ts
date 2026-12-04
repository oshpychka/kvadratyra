import { defaultBaseboard, defaultCeiling } from "./defaults";
import {
  findFaces,
  insetPolygon,
  labelPoint,
  signedArea,
  type Face,
  type Vec,
} from "@kvadratura/geometry";
import { createId, updateActivePlan } from "./plan";
import type { Plan, Project } from "./schema/project";
import type { Room } from "./schema/structure";

export type RoomShape = {
  room: Room;
  outline: Vec[];
  floor: Vec[];
  area: number;
  label: Vec;
};

const facesOf = (plan: Plan, levelId: string) =>
  findFaces(
    Object.values(plan.nodes).filter((node) => node.levelId === levelId),
    Object.values(plan.walls)
      .filter((wall) => wall.levelId === levelId)
      .map((wall) => ({ id: wall.id, a: wall.startNodeId, b: wall.endNodeId })),
  );

const overlap = (a: readonly string[], b: readonly string[]) => {
  const set = new Set(a);
  const shared = b.filter((id) => set.has(id)).length;
  return shared / (a.length + b.length - shared);
};

const sameIds = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id, index) => id === b[index]);

const emptyRoom = (levelId: string, wallIds: string[]): Room => ({
  id: createId(),
  levelId,
  type: "unassigned",
  name: null,
  wallIds,
  ceilingHeight: null,
  floorFinish: null,
  ceilingFinish: null,
  ceiling: defaultCeiling,
  baseboard: defaultBaseboard,
});

const matchLevel = (
  faces: Face[],
  previous: Room[],
  levelId: string,
): Room[] => {
  const pairs = faces
    .flatMap((face, faceIndex) =>
      previous.map((room) => ({
        faceIndex,
        room,
        score: overlap(face.edgeIds, room.wallIds),
      })),
    )
    .filter((pair) => pair.score > 0)
    .sort((left, right) => right.score - left.score);

  const byFace = new Map<number, Room>();
  const used = new Set<string>();
  for (const { faceIndex, room } of pairs) {
    if (byFace.has(faceIndex) || used.has(room.id)) continue;
    byFace.set(faceIndex, room);
    used.add(room.id);
  }

  return faces.map((face, faceIndex) => {
    const wallIds = [...face.edgeIds].sort();
    const matched = byFace.get(faceIndex);
    if (matched)
      return sameIds(matched.wallIds, wallIds)
        ? matched
        : { ...matched, wallIds };
    const parent = pairs.find((pair) => pair.faceIndex === faceIndex)?.room;
    return parent
      ? { ...parent, id: createId(), name: null, wallIds }
      : emptyRoom(levelId, wallIds);
  });
};

export const syncRooms = (plan: Plan): Plan => {
  const rooms = Object.keys(plan.levels).flatMap((levelId) =>
    matchLevel(
      facesOf(plan, levelId),
      Object.values(plan.rooms).filter((room) => room.levelId === levelId),
      levelId,
    ),
  );
  const unchanged =
    rooms.length === Object.keys(plan.rooms).length &&
    rooms.every((room) => plan.rooms[room.id] === room);
  if (unchanged) return plan;
  return {
    ...plan,
    rooms: Object.fromEntries(rooms.map((room) => [room.id, room])),
  };
};

const shapeCache = new WeakMap<Plan, RoomShape[]>();

export const roomShapes = (plan: Plan): RoomShape[] => {
  const cached = shapeCache.get(plan);
  if (cached) return cached;
  const rooms = Object.values(plan.rooms);
  const shapes = Object.keys(plan.levels).flatMap((levelId) =>
    facesOf(plan, levelId).flatMap((face) => {
      const key = [...face.edgeIds].sort();
      const room = rooms.find((candidate) => sameIds(candidate.wallIds, key));
      if (!room) return [];
      const outline = face.nodeIds.map((id) => {
        const node = plan.nodes[id]!;
        return { x: node.x, y: node.y };
      });
      const floor = insetPolygon(
        outline,
        face.edgeIds.map((id) => (plan.walls[id]?.thickness ?? 0) / 2),
      );
      return [
        {
          room,
          outline,
          floor,
          area: Math.abs(signedArea(floor)),
          label: labelPoint(floor),
        },
      ];
    }),
  );
  shapeCache.set(plan, shapes);
  return shapes;
};

export const updateLayout = (
  project: Project,
  update: (plan: Plan) => Plan,
): Project =>
  updateActivePlan(project, (plan) => {
    const next = update(plan);
    return next === plan ? plan : syncRooms(next);
  });
