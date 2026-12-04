import { updateActivePlan } from "../plan";
import type { Room } from "../schema/structure";
import type { Command } from "./command";

type RoomPatch = Partial<
  Pick<
    Room,
    | "type"
    | "name"
    | "ceilingHeight"
    | "floorFinish"
    | "ceilingFinish"
    | "ceiling"
    | "baseboard"
  >
>;

export const updateRoom = (roomId: string, patch: RoomPatch): Command => ({
  name: "updateRoom",
  run: (project) =>
    updateActivePlan(project, (plan) => {
      const room = plan.rooms[roomId];
      if (!room) return plan;
      const changed = (Object.keys(patch) as (keyof RoomPatch)[]).some(
        (key) => patch[key] !== room[key],
      );
      if (!changed) return plan;
      return {
        ...plan,
        rooms: { ...plan.rooms, [roomId]: { ...room, ...patch } },
      };
    }),
});
