import { ruleParams } from "@kvadratura/catalog";
import { activePlan, roomShapes } from "@kvadratura/model";
import { createFinding, type Rule } from "../types";

const { params, source } = ruleParams["room.too-small"];

export const roomTooSmall: Rule = {
  id: "room.too-small",
  level: "hint",
  scope: { entities: ["rooms", "walls", "nodes"], settings: false },
  source,
  check: (project) =>
    roomShapes(activePlan(project))
      .filter((shape) => shape.area < params.minArea)
      .map((shape) =>
        createFinding(roomTooSmall, [shape.room.id], {
          x: Math.round(shape.label.x),
          y: Math.round(shape.label.y),
        }),
      ),
};
