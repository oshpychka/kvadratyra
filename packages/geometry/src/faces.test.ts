import { describe, expect, it } from "vitest";
import { findFaces, signedArea, type GraphEdge, type GraphNode } from "./faces";
import { containsPoint, insetPolygon, labelPoint } from "./polygon";

const node = (id: string, x: number, y: number): GraphNode => ({ id, x, y });
const edge = (a: string, b: string): GraphEdge => ({ id: `${a}${b}`, a, b });

const square = [
  node("a", 0, 0),
  node("b", 4000, 0),
  node("c", 4000, 3000),
  node("d", 0, 3000),
];
const ring = [edge("a", "b"), edge("b", "c"), edge("c", "d"), edge("d", "a")];

describe("findFaces", () => {
  it("finds one room inside a closed loop", () => {
    const faces = findFaces(square, ring);
    expect(faces).toHaveLength(1);
    expect(faces[0]!.area).toBe(12_000_000);
    expect([...faces[0]!.edgeIds].sort()).toEqual(["ab", "bc", "cd", "da"]);
  });

  it("finds nothing for an open chain", () => {
    expect(findFaces(square, ring.slice(0, 3))).toEqual([]);
  });

  it("splits a room in two with a dividing wall", () => {
    const nodes = [...square, node("e", 2000, 0), node("f", 2000, 3000)];
    const edges = [
      edge("a", "e"),
      edge("e", "b"),
      edge("b", "c"),
      edge("c", "f"),
      edge("f", "d"),
      edge("d", "a"),
      edge("e", "f"),
    ];
    const areas = findFaces(nodes, edges).map((face) => face.area);
    expect(areas.sort()).toEqual([6_000_000, 6_000_000]);
  });

  it("ignores a wall that sticks into the room", () => {
    const nodes = [...square, node("e", 2000, 0), node("f", 2000, 1000)];
    const edges = [
      edge("a", "e"),
      edge("e", "b"),
      edge("b", "c"),
      edge("c", "d"),
      edge("d", "a"),
      edge("e", "f"),
    ];
    const faces = findFaces(nodes, edges);
    expect(faces).toHaveLength(1);
    expect(faces[0]!.area).toBe(12_000_000);
    expect(faces[0]!.edgeIds).not.toContain("ef");
    expect(faces[0]!.nodeIds).toHaveLength(5);
  });
});

describe("polygons", () => {
  const box = [
    { x: 0, y: 0 },
    { x: 4000, y: 0 },
    { x: 4000, y: 3000 },
    { x: 0, y: 3000 },
  ];

  it("insets a room by half of each wall thickness", () => {
    const inner = insetPolygon(box, [150, 150, 50, 150]);
    expect(inner[0]).toEqual({ x: 150, y: 150 });
    expect(inner[2]).toEqual({ x: 3850, y: 2950 });
    expect(signedArea(inner)).toBe(3700 * 2800);
  });

  it("places a label inside an L-shaped room", () => {
    const shape = [
      { x: 0, y: 0 },
      { x: 4000, y: 0 },
      { x: 4000, y: 1000 },
      { x: 1000, y: 1000 },
      { x: 1000, y: 4000 },
      { x: 0, y: 4000 },
    ];
    expect(containsPoint(shape, labelPoint(shape))).toBe(true);
    expect(containsPoint(shape, { x: 3000, y: 3000 })).toBe(false);
  });
});
