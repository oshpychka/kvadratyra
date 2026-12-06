import { findOpeningType } from "@kvadratura/catalog";
import {
  add,
  containsPoint,
  scale,
  signedArea,
  type Vec,
} from "@kvadratura/geometry";
import { openingFrame, roomShapes, type Plan } from "@kvadratura/model";

const DOOR_STEP = 450;

export type TourRoom = { id: string; floor: Vec[] };

export type Door = {
  from: string | null;
  to: string | null;
  sides: [Vec, Vec];
};

export type RoomVisit = { room: TourRoom; door: Door | null };

const roomAt = (rooms: TourRoom[], point: Vec) =>
  rooms.find((room) => containsPoint(room.floor, point))?.id ?? null;

const doorsOf = (plan: Plan, rooms: TourRoom[]): Door[] =>
  Object.values(plan.openings).flatMap((opening) => {
    if (findOpeningType(opening.catalogId)?.kind !== "door") return [];
    const frame = openingFrame(plan, opening);
    if (!frame) return [];
    const middle = scale(add(frame.start, frame.end), 0.5);
    const reach = frame.wall.thickness / 2 + DOOR_STEP;
    const sides: [Vec, Vec] = [
      add(middle, scale(frame.normal, reach)),
      add(middle, scale(frame.normal, -reach)),
    ];
    return [
      { from: roomAt(rooms, sides[0]), to: roomAt(rooms, sides[1]), sides },
    ];
  });

export const sideOf = (door: Door, roomId: string | null) =>
  door.from === roomId ? door.sides[0] : door.sides[1];

const otherRoom = (door: Door, roomId: string | null) =>
  door.from === roomId ? door.to : door.from;

export const roomOrder = (plan: Plan): RoomVisit[] => {
  const rooms = roomShapes(plan).map(({ room, floor }) => ({
    id: room.id,
    floor,
  }));
  if (rooms.length === 0) return [];
  const doors = doorsOf(plan, rooms);
  const entrance =
    doors.find((door) => (door.from === null) !== (door.to === null)) ?? null;
  const biggest = [...rooms].sort(
    (a, b) => Math.abs(signedArea(b.floor)) - Math.abs(signedArea(a.floor)),
  )[0]!;
  const firstId = entrance ? (entrance.from ?? entrance.to)! : biggest.id;
  const order: RoomVisit[] = [];
  const visited = new Set<string>();

  const visit = (roomId: string, door: Door | null) => {
    visited.add(roomId);
    order.push({ room: rooms.find((room) => room.id === roomId)!, door });
    for (const next of doors) {
      if (next.from !== roomId && next.to !== roomId) continue;
      const other = otherRoom(next, roomId);
      if (other && !visited.has(other)) visit(other, next);
    }
  };

  visit(firstId, entrance);
  return order;
};
