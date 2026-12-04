import { cross, sub, type Vec } from "./vec";

export type GraphNode = { id: string; x: number; y: number };

export type GraphEdge = { id: string; a: string; b: string };

export type Face = { nodeIds: string[]; edgeIds: string[]; area: number };

type HalfEdge = { edge: string; from: string; to: string; angle: number };

export const signedArea = (points: readonly Vec[]) => {
  let sum = 0;
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index]!;
    const next = points[(index + 1) % points.length]!;
    sum += cross(current, next);
  }
  return sum / 2;
};

const pruneSpurs = (nodeIds: string[], edgeIds: string[]) => {
  let nodes = nodeIds;
  let edges = edgeIds;
  let spur = 0;
  while (spur !== -1 && edges.length > 2) {
    const count = edges.length;
    spur = edges.findIndex(
      (edge, index) => edge === edges[(index + 1) % count],
    );
    if (spur === -1) break;
    edges = [...edges.slice(spur), ...edges.slice(0, spur)].slice(2);
    const rotated = [...nodes.slice(spur), ...nodes.slice(0, spur)];
    nodes = [rotated[0]!, ...rotated.slice(3)];
  }
  return { nodes, edges };
};

export const findFaces = (
  graphNodes: readonly GraphNode[],
  graphEdges: readonly GraphEdge[],
): Face[] => {
  const position = new Map(graphNodes.map((node) => [node.id, node]));
  const outgoing = new Map<string, HalfEdge[]>();
  const halfEdges: HalfEdge[] = [];

  for (const edge of graphEdges) {
    const a = position.get(edge.a);
    const b = position.get(edge.b);
    if (!a || !b || edge.a === edge.b) continue;
    for (const [from, to] of [
      [a, b],
      [b, a],
    ] as const) {
      const direction = sub(to, from);
      const half = {
        edge: edge.id,
        from: from.id,
        to: to.id,
        angle: Math.atan2(direction.y, direction.x),
      };
      halfEdges.push(half);
      const list = outgoing.get(from.id) ?? [];
      list.push(half);
      outgoing.set(from.id, list);
    }
  }
  for (const list of outgoing.values()) list.sort((p, q) => p.angle - q.angle);

  const nextOf = (half: HalfEdge) => {
    const list = outgoing.get(half.to)!;
    const twin = list.findIndex(
      (candidate) => candidate.edge === half.edge && candidate.to === half.from,
    );
    return list[(twin - 1 + list.length) % list.length]!;
  };

  const visited = new Set<HalfEdge>();
  const faces: Face[] = [];
  for (const start of halfEdges) {
    if (visited.has(start)) continue;
    const nodeIds: string[] = [];
    const edgeIds: string[] = [];
    let half = start;
    while (!visited.has(half)) {
      visited.add(half);
      nodeIds.push(half.from);
      edgeIds.push(half.edge);
      half = nextOf(half);
    }
    const pruned = pruneSpurs(nodeIds, edgeIds);
    if (pruned.nodes.length < 3) continue;
    const area = signedArea(pruned.nodes.map((id) => position.get(id)!));
    if (area <= 0) continue;
    faces.push({ nodeIds: pruned.nodes, edgeIds: pruned.edges, area });
  }
  return faces;
};
