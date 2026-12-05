import { findMaterial, parquetTextures } from "@kvadratura/catalog";
import { createFinish, type Finish, type Gloss } from "@kvadratura/model";
import { Color, MeshStandardMaterial, type Texture } from "three";
import { tileMaps } from "../finishes/tile-maps";
import {
  drawWallpaper,
  WALLPAPER_PERIOD_MM,
} from "../finishes/wallpaper-designs";
import {
  fromCanvas,
  luminanceMap,
  normalOnly,
  photoMaps,
  slatCanvas,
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

const WALLPAPER_PX = 512;

const build = (finish: Finish) => {
  const material = findMaterial(finish.materialId);
  const color = finish.color ?? material?.baseColor ?? "#f2efe9";
  const roughness =
    material?.glossy && finish.gloss
      ? glossRoughness[finish.gloss]
      : (material?.roughness ?? 0.9);
  const result = new MeshStandardMaterial({
    roughness,
    color: new Color(color),
  });
  if (!material) return result;
  if (material.texture) {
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
  if (material.look === "tile" && tile) {
    const maps = tileMaps(tile, color, finish.pattern === "offset", roughness);
    result.map = place(fromCanvas(maps.map, true), maps.period, finish);
    result.normalMap = place(
      fromCanvas(maps.normalMap, false),
      maps.period,
      finish,
    );
    result.roughnessMap = place(
      fromCanvas(maps.roughnessMap, false),
      maps.period,
      finish,
    );
    result.roughness = 1;
    result.color = new Color("#ffffff");
    return result;
  }
  if (material.design) {
    const period: [number, number] = [WALLPAPER_PERIOD_MM, WALLPAPER_PERIOD_MM];
    const canvas = drawWallpaper(material.design, color, WALLPAPER_PX);
    result.map = place(fromCanvas(canvas, true), period, finish);
    result.color = new Color("#ffffff");
  } else if (material.look === "slats") {
    result.map = place(fromCanvas(slatCanvas(color), true), [100, 100], finish);
    result.color = new Color("#ffffff");
  }
  if (material.detail) {
    const { id, size, contrast, normalScale } = material.detail;
    const period: [number, number] = [size, size];
    result.normalMap = place(normalOnly(id), period, finish);
    result.normalScale.set(normalScale, normalScale);
    if (!result.map && contrast > 0)
      result.map = place(luminanceMap(id, contrast), period, finish);
  }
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
