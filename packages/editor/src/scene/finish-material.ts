import { findMaterial, parquetTextures } from "@kvadratura/catalog";
import { createFinish, type Finish, type Gloss } from "@kvadratura/model";
import { Color, MeshStandardMaterial, type Texture } from "three";
import {
  carpetPattern,
  photoMaps,
  slatPattern,
  tilePattern,
  wallpaperPattern,
  type Pattern,
} from "./finish-textures";

const glossRoughness: Record<Gloss, number> = {
  deepMatte: 0.95,
  matte: 0.85,
  semiMatte: 0.7,
  satin: 0.5,
  semiGloss: 0.3,
  gloss: 0.14,
};

const cache = new Map<string, MeshStandardMaterial>();

const place = (
  texture: Texture,
  periodMm: [number, number],
  finish: Finish,
  turn = finish.pattern === "diagonal" ? 45 : 0,
) => {
  const factor = 100 / finish.scale;
  texture.repeat.set(
    (1000 / periodMm[0]) * factor,
    (1000 / periodMm[1]) * factor,
  );
  texture.rotation = ((finish.rotation + turn) * Math.PI) / 180;
  return texture;
};

const placePattern = (pattern: Pattern, finish: Finish) =>
  place(pattern.texture, pattern.period, finish);

const build = (finish: Finish) => {
  const material = findMaterial(finish.materialId);
  const color = finish.color ?? material?.baseColor ?? "#f2efe9";
  const roughness =
    material?.glossy && finish.gloss
      ? glossRoughness[finish.gloss]
      : (material?.roughness ?? 0.9);
  const result = new MeshStandardMaterial({ roughness });
  if (!material) return result;
  if (material.look === "photo" && material.texture) {
    const texture =
      material.id === "parquet"
        ? parquetTextures[finish.pattern]
        : material.texture;
    const maps = photoMaps(texture.id);
    const period: [number, number] = [texture.size, texture.size];
    const turn = material.id === "parquet" ? 0 : undefined;
    result.map = place(maps.map, period, finish, turn);
    result.normalMap = place(maps.normalMap, period, finish, turn);
    result.roughnessMap = place(maps.roughnessMap, period, finish, turn);
    result.roughness = 1;
    result.color = new Color(
      material.tintable && finish.color ? color : "#ffffff",
    );
    return result;
  }
  const tile = finish.tile ?? material.tile;
  if (material.look === "tile" && tile)
    result.map = placePattern(
      tilePattern(tile, color, finish.pattern === "offset"),
      finish,
    );
  else if (material.look === "wallpaper")
    result.map = placePattern(wallpaperPattern(color), finish);
  else if (material.look === "carpet")
    result.map = placePattern(carpetPattern(color), finish);
  else if (material.look === "slats")
    result.map = placePattern(slatPattern(color), finish);
  else result.color = new Color(color);
  return result;
};

export const finishMaterial = (
  finish: Finish | null,
  fallbackMaterialId: string,
) => {
  const resolved = finish ?? createFinish(fallbackMaterialId);
  const key = JSON.stringify(resolved);
  const cached = cache.get(key);
  if (cached) return cached;
  const material = build(resolved);
  cache.set(key, material);
  return material;
};
