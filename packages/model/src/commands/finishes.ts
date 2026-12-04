import { roomShapes } from "../rooms";
import { updateActivePlan } from "../plan";
import type { Finish } from "../schema/primitives";
import { finishKey, sideFacing, type WallSide } from "../wall-sides";
import type { Command } from "./command";

export const setWallFinish = (
  wallId: string,
  side: WallSide,
  finish: Finish | null,
): Command => ({
  name: "setWallFinish",
  run: (project) =>
    updateActivePlan(project, (plan) => {
      const wall = plan.walls[wallId];
      if (!wall) return plan;
      return {
        ...plan,
        walls: {
          ...plan.walls,
          [wallId]: { ...wall, [finishKey(side)]: finish },
        },
      };
    }),
});

export const setRoomWallsFinish = (
  roomId: string,
  finish: Finish | null,
): Command => ({
  name: "setRoomWallsFinish",
  run: (project) =>
    updateActivePlan(project, (plan) => {
      const shape = roomShapes(plan).find((item) => item.room.id === roomId);
      if (!shape) return plan;
      const walls = { ...plan.walls };
      for (const wallId of shape.room.wallIds) {
        const wall = walls[wallId];
        const side = wall && sideFacing(plan, wall, shape);
        if (wall && side)
          walls[wallId] = { ...wall, [finishKey(side)]: finish };
      }
      return { ...plan, walls };
    }),
});
