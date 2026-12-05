import { findPartMaterial } from "@kvadratura/catalog";
import { Color, MeshStandardMaterial } from "three";
import { normalOnly, photoMaps } from "../scene/finish-textures";

const cache = new Map<string, MeshStandardMaterial>();

const build = (id: string) => {
  const spec = findPartMaterial(id);
  const material = new MeshStandardMaterial({
    color: new Color(spec?.color ?? "#cccccc"),
    roughness: spec?.roughness ?? 0.6,
    metalness: spec?.metalness ?? 0,
  });
  if (!spec) return material;
  if (spec.texture) {
    const maps = photoMaps(spec.texture.id);
    material.map = maps.map;
    material.normalMap = maps.normalMap;
  }
  if (spec.relief) {
    const normal = normalOnly(spec.relief.id);
    normal.repeat.set(1000 / spec.relief.size, 1000 / spec.relief.size);
    material.normalMap = normal;
    material.normalScale.set(spec.relief.strength, spec.relief.strength);
  }
  if (spec.kind === "glass" && spec.id === "glassClear") {
    material.transparent = true;
    material.opacity = 0.22;
    material.depthWrite = false;
  }
  return material;
};

export const partMaterial = (id: string) => {
  const cached = cache.get(id);
  if (cached) return cached;
  const material = build(id);
  cache.set(id, material);
  return material;
};

export const fixedMaterial = (
  key: string,
  color: string,
  roughness: number,
  metalness = 0,
) => {
  const id = `fixed:${key}`;
  const cached = cache.get(id);
  if (cached) return cached;
  const material = new MeshStandardMaterial({
    color: new Color(color),
    roughness,
    metalness,
  });
  cache.set(id, material);
  return material;
};
