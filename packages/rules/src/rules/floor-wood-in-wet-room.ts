import { ruleParams } from "@kvadratura/catalog";
import { activePlan, roomShapes, type RoomType } from "@kvadratura/model";
import { createFinding, type Rule } from "../types";

const { source } = ruleParams["floor.wood-in-wet-room"];

const WET_ROOMS: RoomType[] = ["bathroom", "toilet"];
const WOOD_FLOORS = ["laminate", "parquet"];

export const floorWoodInWetRoom: Rule = {
  id: "floor.wood-in-wet-room",
  level: "warning",
  scope: { entities: ["rooms", "walls", "nodes"], settings: false },
  source,
  check: (project) =>
    roomShapes(activePlan(project))
      .filter(
        ({ room }) =>
          WET_ROOMS.includes(room.type) &&
          WOOD_FLOORS.includes(room.floorFinish?.materialId ?? ""),
      )
      .map((shape) =>
        createFinding(floorWoodInWetRoom, [shape.room.id], {
          x: Math.round(shape.label.x),
          y: Math.round(shape.label.y),
        }),
      ),
};
