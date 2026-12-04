import {
  containsPoint,
  dot,
  normalize,
  perpendicular,
  projectOnSegment,
  sub,
} from "@kvadratura/geometry";
import {
  activePlan,
  addOpening,
  addWallSegment,
  createFinish,
  createProject,
  firstLevelId,
  roomShapes,
  setRoomWallsFinish,
  updateRoom,
  type Finish,
  type Plan,
  type Point2,
  type Project,
  type RoomType,
  type WallKind,
} from "@kvadratura/model";
import { findOpeningType } from "../openings";
import { defaultFloorFor } from "../materials";
import { wallTypes } from "../wall-types";

export type TemplateWall = { from: Point2; to: Point2; kind?: WallKind };
export type TemplateRoom = { at: Point2; type: RoomType };
export type TemplateOpening = {
  at: Point2;
  catalogId: string;
  into: Point2;
  width?: number;
};

export type TemplatePlan = {
  outline: Point2[];
  exteriorThickness: number;
  ceilingHeight: number;
  walls: TemplateWall[];
  rooms: TemplateRoom[];
  openings: TemplateOpening[];
};

type Names = { projectName: string; variantName: string };

const ON_WALL = 1;

const wallFinishFor = (type: RoomType): Finish =>
  type === "bathroom" || type === "toilet"
    ? createFinish("ceramicTile")
    : createFinish("paint", { color: "#efebe4", gloss: "matte" });

const drawWall = (
  project: Project,
  from: Point2,
  to: Point2,
  kind: WallKind,
  height: number,
  thickness?: number,
) => {
  const type = wallTypes[kind];
  return addWallSegment(firstLevelId(activePlan(project)), from, to, {
    kind,
    loadBearing: type.loadBearing,
    structureMaterial: type.structureMaterial,
    thickness: thickness ?? type.thickness,
    height,
  }).run(project);
};

const hostOf = (plan: Plan, point: Point2) =>
  Object.values(plan.walls).find((wall) => {
    const start = plan.nodes[wall.startNodeId];
    const end = plan.nodes[wall.endNodeId];
    return (
      start && end && projectOnSegment(point, start, end).distance <= ON_WALL
    );
  });

const placeOpening = (project: Project, spec: TemplateOpening): Project => {
  const plan = activePlan(project);
  const type = findOpeningType(spec.catalogId);
  const wall = hostOf(plan, spec.at);
  if (!type || !wall) throw new Error(`Cannot place ${spec.catalogId}`);
  const start = plan.nodes[wall.startNodeId]!;
  const end = plan.nodes[wall.endNodeId]!;
  const direction = normalize(sub(end, start));
  const width = spec.width ?? type.width;
  const along = dot(sub(spec.at, start), direction);
  const inside = dot(sub(spec.into, spec.at), perpendicular(direction)) > 0;
  return addOpening({
    catalogId: type.id,
    wallId: wall.id,
    offset: Math.round(along - width / 2),
    width,
    height: type.height,
    sillHeight: type.sillHeight,
    hinge: "left",
    swing: inside ? "inside" : "outside",
    sillDepth: null,
    sashes: [],
  }).run(project);
};

const assignRooms = (project: Project, rooms: TemplateRoom[]): Project =>
  rooms.reduce((current, { at, type }) => {
    const shape = roomShapes(activePlan(current)).find((item) =>
      containsPoint(item.floor, at),
    );
    if (!shape) throw new Error(`No room at ${at.x},${at.y}`);
    const floorFinish: Finish = createFinish(defaultFloorFor(type));
    const typed = updateRoom(shape.room.id, { type, floorFinish }).run(current);
    return setRoomWallsFinish(shape.room.id, wallFinishFor(type)).run(typed);
  }, project);

export const buildTemplate = (spec: TemplatePlan, names: Names): Project => {
  const empty = createProject({
    name: names.projectName,
    variantName: names.variantName,
  });
  const base: Project = {
    ...empty,
    settings: { ...empty.settings, ceilingHeight: spec.ceilingHeight },
  };
  const outlined = spec.outline.reduce(
    (project, corner, index) =>
      drawWall(
        project,
        corner,
        spec.outline[(index + 1) % spec.outline.length]!,
        "exterior",
        spec.ceilingHeight,
        spec.exteriorThickness,
      ),
    base,
  );
  const walled = spec.walls.reduce(
    (project, wall) =>
      drawWall(
        project,
        wall.from,
        wall.to,
        wall.kind ?? "partition",
        spec.ceilingHeight,
      ),
    outlined,
  );
  const typed = assignRooms(walled, spec.rooms);
  return spec.openings.reduce(placeOpening, typed);
};
