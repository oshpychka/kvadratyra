import type { Finish, Plan } from "@kvadratura/model";
import { useMemo } from "react";

const LIMIT = 8;

const finishesOf = (plan: Plan): (Finish | null)[] => [
  ...Object.values(plan.walls).flatMap((wall) => [
    wall.finishLeft,
    wall.finishRight,
  ]),
  ...Object.values(plan.rooms).flatMap((room) => [
    room.floorFinish,
    room.ceilingFinish,
  ]),
];

export const useRecentColors = (plan: Plan) =>
  useMemo(
    () =>
      [
        ...new Set(
          finishesOf(plan).flatMap((finish) =>
            finish?.color ? [finish.color.toLowerCase()] : [],
          ),
        ),
      ].slice(0, LIMIT),
    [plan],
  );
