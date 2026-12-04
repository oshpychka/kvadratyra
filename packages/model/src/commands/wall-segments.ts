import {
  distance,
  projectOnSegment,
  roundVec,
  segmentCrossing,
  type Vec,
} from "@kvadratura/geometry";
import { createId } from "../plan";
import { updateLayout } from "../rooms";
import type { Point2 } from "../schema/primitives";
import type { Plan } from "../schema/project";
import type { Wall } from "../schema/structure";
import type { Command } from "./command";

export const JOIN_TOLERANCE = 1;

export type WallEnd = Point2 | { nodeId: string };

export type WallProps = Pick<
  Wall,
  "kind" | "loadBearing" | "structureMaterial" | "thickness" | "height"
>;

type Segment = { wall: Wall; start: Vec; end: Vec };

const segmentsOf = (plan: Plan, levelId: string): Segment[] =>
  Object.values(plan.walls).flatMap((wall) => {
    const start = plan.nodes[wall.startNodeId];
    const end = plan.nodes[wall.endNodeId];
    return wall.levelId === levelId && start && end
      ? [{ wall, start, end }]
      : [];
  });

const addNode = (plan: Plan, levelId: string, point: Vec): [Plan, string] => {
  const id = createId();
  const { x, y } = roundVec(point);
  return [
    { ...plan, nodes: { ...plan.nodes, [id]: { id, levelId, x, y } } },
    id,
  ];
};

export const splitWallAt = (
  plan: Plan,
  wallId: string,
  point: Vec,
): [Plan, string] => {
  const wall = plan.walls[wallId];
  if (!wall) throw new Error(`Wall ${wallId} not found`);
  const [withNode, nodeId] = addNode(plan, wall.levelId, point);
  const start = withNode.nodes[wall.startNodeId]!;
  const splitAt = distance(start, withNode.nodes[nodeId]!);
  const secondId = createId();
  const openings = Object.fromEntries(
    Object.entries(withNode.openings).map(([id, opening]) =>
      opening.wallId === wallId && opening.offset >= splitAt
        ? [
            id,
            {
              ...opening,
              wallId: secondId,
              offset: Math.round(opening.offset - splitAt),
            },
          ]
        : [id, opening],
    ),
  );
  return [
    {
      ...withNode,
      openings,
      walls: {
        ...withNode.walls,
        [wallId]: { ...wall, endNodeId: nodeId },
        [secondId]: { ...wall, id: secondId, startNodeId: nodeId },
      },
    },
    nodeId,
  ];
};

const resolveEnd = (
  plan: Plan,
  levelId: string,
  end: WallEnd,
): [Plan, string] => {
  if ("nodeId" in end) {
    if (!plan.nodes[end.nodeId])
      throw new Error(`Node ${end.nodeId} not found`);
    return [plan, end.nodeId];
  }
  const existing = Object.values(plan.nodes).find(
    (node) => node.levelId === levelId && distance(node, end) <= JOIN_TOLERANCE,
  );
  if (existing) return [plan, existing.id];
  const host = segmentsOf(plan, levelId)
    .map((segment) => ({
      ...segment,
      projection: projectOnSegment(end, segment.start, segment.end),
    }))
    .filter(
      ({ wall, projection }) =>
        projection.distance <= Math.max(JOIN_TOLERANCE, wall.thickness / 2),
    )
    .sort((a, b) => a.projection.distance - b.projection.distance)[0];
  if (!host) return addNode(plan, levelId, end);
  const point = roundVec(host.projection.point);
  const corner = [host.wall.startNodeId, host.wall.endNodeId].find(
    (nodeId) => distance(plan.nodes[nodeId]!, point) <= host.wall.thickness / 2,
  );
  return corner ? [plan, corner] : splitWallAt(plan, host.wall.id, point);
};

const crossingsAlong = (plan: Plan, levelId: string, start: Vec, end: Vec) =>
  segmentsOf(plan, levelId)
    .map((segment) => ({
      segment,
      crossing: segmentCrossing(start, end, segment.start, segment.end),
    }))
    .filter(
      (
        entry,
      ): entry is {
        segment: Segment;
        crossing: NonNullable<typeof entry.crossing>;
      } =>
        entry.crossing !== null &&
        distance(entry.crossing.point, start) > JOIN_TOLERANCE &&
        distance(entry.crossing.point, end) > JOIN_TOLERANCE &&
        distance(entry.crossing.point, entry.segment.start) > JOIN_TOLERANCE &&
        distance(entry.crossing.point, entry.segment.end) > JOIN_TOLERANCE,
    )
    .sort((left, right) => left.crossing.t - right.crossing.t);

const nodesAlong = (plan: Plan, levelId: string, start: Vec, end: Vec) =>
  Object.values(plan.nodes)
    .filter((node) => node.levelId === levelId)
    .map((node) => ({ node, projection: projectOnSegment(node, start, end) }))
    .filter(
      ({ node, projection }) =>
        projection.distance <= JOIN_TOLERANCE &&
        distance(node, start) > JOIN_TOLERANCE &&
        distance(node, end) > JOIN_TOLERANCE,
    )
    .sort((a, b) => a.projection.t - b.projection.t)
    .map(({ node }) => node.id);

export const addWallSegment = (
  levelId: string,
  from: WallEnd,
  to: WallEnd,
  props: WallProps,
): Command => ({
  name: "addWallSegment",
  run: (project) =>
    updateLayout(project, (initial) => {
      const [withStart, startId] = resolveEnd(initial, levelId, from);
      const [withEnd, endId] = resolveEnd(withStart, levelId, to);
      if (startId === endId) return initial;
      let plan = withEnd;
      const start = plan.nodes[startId]!;
      const end = plan.nodes[endId]!;
      for (const { segment, crossing } of crossingsAlong(
        plan,
        levelId,
        start,
        end,
      ))
        [plan] = splitWallAt(plan, segment.wall.id, crossing.point);
      const stops = [startId, ...nodesAlong(plan, levelId, start, end), endId];
      const walls = { ...plan.walls };
      for (let index = 1; index < stops.length; index += 1) {
        const id = createId();
        walls[id] = {
          id,
          levelId,
          startNodeId: stops[index - 1]!,
          endNodeId: stops[index]!,
          finishLeft: null,
          finishRight: null,
          ...props,
        };
      }
      return { ...plan, walls };
    }),
});

export const moveNodes = (
  moves: { nodeId: string; to: Point2 }[],
): Command => ({
  name: "moveNodes",
  run: (project) =>
    updateLayout(project, (plan) => {
      const changed = moves.filter(({ nodeId, to }) => {
        const node = plan.nodes[nodeId];
        return node && (node.x !== to.x || node.y !== to.y);
      });
      if (changed.length === 0) return plan;
      const nodes = { ...plan.nodes };
      for (const { nodeId, to } of changed)
        nodes[nodeId] = { ...nodes[nodeId]!, ...roundVec(to) };
      return { ...plan, nodes };
    }),
});

export const setWallLength = (wallId: string, length: number): Command => ({
  name: "setWallLength",
  run: (project) =>
    updateLayout(project, (plan) => {
      const wall = plan.walls[wallId];
      const start = wall && plan.nodes[wall.startNodeId];
      const end = wall && plan.nodes[wall.endNodeId];
      if (!wall || !start || !end) return plan;
      const current = distance(start, end);
      if (current === 0 || Math.round(current) === length) return plan;
      const factor = length / current;
      const to = roundVec({
        x: start.x + (end.x - start.x) * factor,
        y: start.y + (end.y - start.y) * factor,
      });
      return { ...plan, nodes: { ...plan.nodes, [end.id]: { ...end, ...to } } };
    }),
});
