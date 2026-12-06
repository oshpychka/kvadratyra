import {
  add,
  containsPoint,
  distance,
  insetPolygon,
  labelPoint,
  lerp,
  normalize,
  scale,
  sub,
  type Vec,
} from "@kvadratura/geometry";
import type { Plan } from "@kvadratura/model";
import { blocked, walkObstacles, type Obstacle } from "../walk/walk-space";
import { roomOrder, sideOf, type RoomVisit } from "./room-order";

export type Shot = { from: Vec; to: Vec; look: Vec; duration: number };

const CORNER_INSET = 600;
const PUSH = 1000;
const PUSH_SHARE = 0.5;
const LOOK_REACH = 4000;
const ROOM_SHOT = 5;
const SMALL_SHOT = 3.5;
const CAMERA_BODY = { feet: 1300, height: 600 };
const VIEW_COS = Math.cos((35 * Math.PI) / 180);
const ITEM_WEIGHT = 1500;

const clear = (obstacles: Obstacle[], point: Vec) =>
  !blocked(obstacles, point, CAMERA_BODY);

const aim = (from: Vec, toward: Vec) =>
  add(from, scale(normalize(sub(toward, from)), LOOK_REACH));

const pushToward = (obstacles: Obstacle[], from: Vec, center: Vec) => {
  const reach = Math.min(PUSH, distance(from, center) * PUSH_SHARE);
  for (let share = 1; share > 0.2; share -= 0.2) {
    const to = add(from, scale(normalize(sub(center, from)), reach * share));
    if (clear(obstacles, to)) return to;
  }
  return from;
};

const inView = (corner: Vec, center: Vec, point: Vec) => {
  const facing = normalize(sub(center, corner));
  const toward = normalize(sub(point, corner));
  return facing.x * toward.x + facing.y * toward.y > VIEW_COS;
};

const cornerShot = (
  visit: RoomVisit,
  obstacles: Obstacle[],
  things: Vec[],
): Shot | null => {
  const { floor } = visit.room;
  const center = labelPoint(floor);
  const inside = things.filter((point) => containsPoint(floor, point));
  const corners = insetPolygon(
    floor,
    floor.map(() => CORNER_INSET),
  ).filter((corner) => clear(obstacles, corner));
  const scored = corners.map((corner) => ({
    corner,
    reach:
      Math.max(...floor.map((point) => distance(point, corner))) +
      inside.filter((point) => inView(corner, center, point)).length *
        ITEM_WEIGHT,
  }));
  const best = scored.sort((a, b) => b.reach - a.reach)[0];
  if (!best || distance(best.corner, center) < CORNER_INSET) return null;
  return {
    from: best.corner,
    to: pushToward(obstacles, best.corner, center),
    look: aim(best.corner, center),
    duration: ROOM_SHOT,
  };
};

const doorwayShot = (visit: RoomVisit): Shot | null => {
  if (!visit.door) return null;
  const center = labelPoint(visit.room.floor);
  const inside = sideOf(visit.door, visit.room.id);
  const outside =
    visit.door.sides[0] === inside ? visit.door.sides[1] : visit.door.sides[0];
  return {
    from: outside,
    to: lerp(outside, inside, 0.8),
    look: aim(outside, center),
    duration: SMALL_SHOT,
  };
};

export const autoShots = (plan: Plan): Shot[] => {
  const obstacles = walkObstacles(plan);
  const things = Object.values(plan.items).map(({ position }) => ({
    x: position.x,
    y: position.y,
  }));
  return roomOrder(plan).flatMap((visit) => {
    const shot = cornerShot(visit, obstacles, things) ?? doorwayShot(visit);
    return shot ? [shot] : [];
  });
};
