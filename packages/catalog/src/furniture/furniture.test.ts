import { describe, expect, it } from "vitest";
import { licenses } from "../licenses";
import { lightTypes } from "../lights";
import { findPartMaterial } from "./part-materials";
import { furnitureTypes } from "./furniture";

const within = (value: number, [min, max]: readonly [number, number]) =>
  value >= min && value <= max;

describe("furniture catalog", () => {
  it("has unique ids", () => {
    const ids = furnitureTypes.map((type) => type.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("keeps every default size inside its standard range", () => {
    const outside = furnitureTypes.filter(
      ({ size, ranges }) =>
        !within(size.width, ranges.width) ||
        !within(size.depth, ranges.depth) ||
        !within(size.height, ranges.height),
    );
    expect(outside.map((type) => type.id)).toEqual([]);
  });

  it("gives every part a known material of an allowed kind", () => {
    const broken = furnitureTypes.flatMap((type) =>
      Object.entries(type.parts)
        .filter(([, part]) => {
          const material = findPartMaterial(part.material);
          return !material || !part.kinds.includes(material.kind);
        })
        .map(([name]) => `${type.id}.${name}`),
    );
    expect(broken).toEqual([]);
  });

  it("lists a license for every ready made model", () => {
    const files = [
      ...furnitureTypes.flatMap(({ model }) =>
        model.kind === "asset" ? [model.file] : [],
      ),
      ...lightTypes.flatMap(({ asset }) => (asset ? [asset] : [])),
    ];
    const licensed = new Set<string>(licenses.map((entry) => entry.id));
    expect(files.filter((file) => !licensed.has(`model.${file}`))).toEqual([]);
  });
});
