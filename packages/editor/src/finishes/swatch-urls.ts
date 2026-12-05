import type { WallpaperDesign } from "@kvadratura/catalog";
import { luminanceCanvas } from "./luminance";
import { drawWallpaper } from "./wallpaper-designs";

const SWATCH_PX = 128;
const designCache = new Map<string, string>();
const luminanceCache = new Map<string, string>();

export const wallpaperSwatchUrl = (design: WallpaperDesign, color: string) => {
  const key = `${design}:${color}`;
  const cached = designCache.get(key);
  if (cached) return cached;
  const url = drawWallpaper(design, color, SWATCH_PX).toDataURL();
  designCache.set(key, url);
  return url;
};

export const cachedLuminanceUrl = (id: string, contrast: number) =>
  luminanceCache.get(`${id}:${contrast}`) ?? null;

export const luminanceUrl = async (id: string, contrast: number) => {
  const key = `${id}:${contrast}`;
  const cached = luminanceCache.get(key);
  if (cached) return cached;
  const canvas = await luminanceCanvas(id, contrast);
  const url = canvas.toDataURL("image/webp");
  luminanceCache.set(key, url);
  return url;
};
