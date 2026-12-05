import { createId } from "../plan";
import { updateLayout } from "../rooms";
import type { Point2 } from "../schema/primitives";
import type { Plan } from "../schema/project";
import type { Wall } from "../schema/structure";
import type { Command } from "./command";

type WallDraft = Pick<
  Wall,
  | "levelId"
  | "kind"
  | "loadBearing"
  | "structureMaterial"
  | "thickness"
  | "height"
> & {
  id?: string;
  start: Point2 | { nodeId: string };
  end: Point2 | { nodeId: string };
};

const resolveNode = (
  plan: Plan,
  levelId: string,
  end: WallDraft["start"],
): [Plan, string] => {
  if ("nodeId" in end) {
    if (!plan.nodes[end.nodeId])
      throw new Error(`Node ${end.nodeId} not found`);
    return [plan, end.nodeId];
  }
  const id = createId();
  return [
    {
      ...plan,
      nodes: { ...plan.nodes, [id]: { id, levelId, x: end.x, y: end.y } },
    },
    id,
  ];
};

export const addWall = ({
  id = createId(),
  start,
  end,
  ...wall
}: WallDraft): Command => ({
  name: "addWall",
  run: (project) =>
    updateLayout(project, (plan) => {
      const [withStart, startNodeId] = resolveNode(plan, wall.levelId, start);
      const [withEnd, endNodeId] = resolveNode(withStart, wall.levelId, end);
      return {
        ...withEnd,
        walls: {
          ...withEnd.walls,
          [id]: {
            id,
            startNodeId,
            endNodeId,
            finishLeft: null,
            finishRight: null,
            ...wall,
          },
        },
      };
    }),
});

export const moveNode = (nodeId: string, to: Point2): Command => ({
  name: "moveNode",
  run: (project) =>
    updateLayout(project, (plan) => {
      const node = plan.nodes[nodeId];
      if (!node || (node.x === to.x && node.y === to.y)) return plan;
      return {
        ...plan,
        nodes: { ...plan.nodes, [nodeId]: { ...node, x: to.x, y: to.y } },
      };
    }),
});

export const updateWall = (
  wallId: string,
  patch: Partial<Omit<Wall, "id">>,
): Command => ({
  name: "updateWall",
  run: (project) =>
    updateLayout(project, (plan) => {
      const wall = plan.walls[wallId];
      if (!wall) return plan;
      return {
        ...plan,
        walls: { ...plan.walls, [wallId]: { ...wall, ...patch } },
      };
    }),
});

const isNodeUsed = (walls: Plan["walls"], nodeId: string) =>
  Object.values(walls).some(
    (wall) => wall.startNodeId === nodeId || wall.endNodeId === nodeId,
  );

export const removeWall = (wallId: string): Command => ({
  name: "removeWall",
  run: (project) =>
    updateLayout(project, (plan) => {
      const wall = plan.walls[wallId];
      if (!wall) return plan;
      const walls = Object.fromEntries(
        Object.entries(plan.walls).filter(([id]) => id !== wallId),
      );
      const openings = Object.fromEntries(
        Object.entries(plan.openings).filter(
          ([, opening]) => opening.wallId !== wallId,
        ),
      );
      const nodes = Object.fromEntries(
        Object.entries(plan.nodes).filter(
          ([id]) =>
            (id !== wall.startNodeId && id !== wall.endNodeId) ||
            isNodeUsed(walls, id),
        ),
      );
      const onWall = (host: { kind: string; wallId?: string }) =>
        host.kind === "wall" && host.wallId === wallId;
      const items = Object.fromEntries(
        Object.entries(plan.items).filter(([, item]) => !onWall(item.host)),
      );
      const lights = Object.fromEntries(
        Object.entries(plan.lights).filter(([, light]) => !onWall(light.host)),
      );
      return { ...plan, walls, openings, nodes, items, lights };
    }),
});
