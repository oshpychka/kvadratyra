import type { Finish } from "@kvadratura/model";
import {
  CanvasTexture,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
} from "three";

const loader = new TextureLoader();
const loadListeners = new Set<() => void>();

export const onTextureLoad = (listener: () => void) => {
  loadListeners.add(listener);
  return () => {
    loadListeners.delete(listener);
  };
};

const notifyLoaded = () => loadListeners.forEach((listener) => listener());

const prepare = <T extends Texture>(texture: T, srgb: boolean): T => {
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.anisotropy = 8;
  texture.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
  return texture;
};

export type PhotoMaps = {
  map: Texture;
  normalMap: Texture;
  roughnessMap: Texture;
};

const photo = (id: string, name: string, srgb: boolean) =>
  prepare(loader.load(`/textures/${id}/${name}.webp`, notifyLoaded), srgb);

export const photoMaps = (id: string): PhotoMaps => ({
  map: photo(id, "color", true),
  normalMap: photo(id, "normal", false),
  roughnessMap: photo(id, "roughness", false),
});

const canvasOf = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(4, Math.round(width));
  canvas.height = Math.max(4, Math.round(height));
  return [canvas, canvas.getContext("2d")!] as const;
};

const PX_PER_MM = 0.5;
const MAX_PX = 512;

export type Pattern = { texture: Texture; period: [number, number] };

export const tilePattern = (
  tile: NonNullable<Finish["tile"]>,
  color: string,
  offset: boolean,
): Pattern => {
  const periodX = tile.width + tile.groutWidth;
  const periodY = (tile.height + tile.groutWidth) * (offset ? 2 : 1);
  const px = Math.min(PX_PER_MM, MAX_PX / Math.max(periodX, periodY));
  const [canvas, context] = canvasOf(periodX * px, periodY * px);
  const grout = Math.max(1, tile.groutWidth * px);
  context.fillStyle = tile.groutColor;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = color;
  const rowHeight = (tile.height + tile.groutWidth) * px;
  const rows = offset ? 2 : 1;
  for (let row = 0; row < rows; row += 1) {
    const shift = row % 2 === 1 ? (periodX * px) / 2 : 0;
    for (const start of [shift - periodX * px, shift]) {
      context.fillRect(
        start + grout / 2,
        row * rowHeight + grout / 2,
        tile.width * px,
        tile.height * px,
      );
    }
  }
  return {
    texture: prepare(new CanvasTexture(canvas), true),
    period: [periodX, periodY],
  };
};

const shade = (color: string, amount: number) => {
  const value = parseInt(color.slice(1), 16);
  const channel = (shift: number) =>
    Math.max(0, Math.min(255, ((value >> shift) & 255) + amount));
  return `rgb(${channel(16)} ${channel(8)} ${channel(0)})`;
};

export const wallpaperPattern = (color: string): Pattern => {
  const [canvas, context] = canvasOf(265, 64);
  context.fillStyle = color;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = shade(color, -10);
  for (let x = 0; x < canvas.width; x += 22)
    context.fillRect(x, 0, 6, canvas.height);
  context.fillStyle = shade(color, -18);
  context.fillRect(canvas.width - 1, 0, 1, canvas.height);
  return {
    texture: prepare(new CanvasTexture(canvas), true),
    period: [530, 128],
  };
};

export const carpetPattern = (color: string): Pattern => {
  const [canvas, context] = canvasOf(128, 128);
  context.fillStyle = color;
  context.fillRect(0, 0, canvas.width, canvas.height);
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let index = 0; index < 2600; index += 1) {
    context.fillStyle = shade(color, Math.round((random() - 0.5) * 36));
    context.fillRect(random() * 128, random() * 128, 1.5, 1.5);
  }
  return {
    texture: prepare(new CanvasTexture(canvas), true),
    period: [300, 300],
  };
};

export const slatPattern = (color: string): Pattern => {
  const [canvas, context] = canvasOf(8, 100);
  context.fillStyle = shade(color, -70);
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = color;
  context.fillRect(0, 0, canvas.width, 84);
  context.fillStyle = shade(color, 14);
  context.fillRect(0, 0, canvas.width, 6);
  return {
    texture: prepare(new CanvasTexture(canvas), true),
    period: [100, 100],
  };
};
