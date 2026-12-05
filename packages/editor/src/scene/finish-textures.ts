import {
  CanvasTexture,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
} from "three";
import { canvasOf, shade } from "../finishes/canvas";
import { luminanceCanvas, textureUrl } from "../finishes/luminance";

const loader = new TextureLoader();
const loadListeners = new Set<() => void>();

export const onTextureLoad = (listener: () => void) => {
  loadListeners.add(listener);
  return () => {
    loadListeners.delete(listener);
  };
};

export const notifyLoaded = () =>
  loadListeners.forEach((listener) => listener());

const prepare = <T extends Texture>(texture: T, srgb: boolean): T => {
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.anisotropy = 8;
  texture.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
  return texture;
};

const photo = (id: string, name: string, srgb: boolean) =>
  prepare(loader.load(textureUrl(id, name), notifyLoaded), srgb);

export const fromCanvas = (canvas: HTMLCanvasElement, srgb: boolean) =>
  prepare(new CanvasTexture(canvas), srgb);

export const photoMaps = (id: string) => ({
  map: photo(id, "color", true),
  normalMap: photo(id, "normal", false),
  roughnessMap: photo(id, "roughness", false),
});

export const normalOnly = (id: string) => photo(id, "normal", false);

export const luminanceMap = (id: string, contrast: number) => {
  const [blank, context] = canvasOf(4, 4);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, 4, 4);
  const texture = fromCanvas(blank, true);
  void luminanceCanvas(id, contrast).then((canvas) => {
    texture.dispose();
    texture.image = canvas;
    texture.needsUpdate = true;
    notifyLoaded();
  });
  return texture;
};

export const slatCanvas = (color: string) => {
  const [canvas, context] = canvasOf(8, 100);
  context.fillStyle = shade(color, -70);
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = color;
  context.fillRect(0, 0, canvas.width, 84);
  context.fillStyle = shade(color, 14);
  context.fillRect(0, 0, canvas.width, 6);
  return canvas;
};
