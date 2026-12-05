import { canvasOf } from "./canvas";

export const textureUrl = (id: string, name: string) =>
  `/textures/${id}/${name}.webp`;

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });

const luminanceOf = (image: HTMLImageElement, contrast: number) => {
  const [canvas, context] = canvasOf(image.width, image.height);
  context.drawImage(image, 0, 0);
  const data = context.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = data.data;
  const values = new Float32Array(pixels.length / 4);
  let total = 0;
  for (let index = 0; index < values.length; index += 1) {
    const offset = index * 4;
    values[index] =
      pixels[offset]! * 0.2126 +
      pixels[offset + 1]! * 0.7152 +
      pixels[offset + 2]! * 0.0722;
    total += values[index]!;
  }
  const mean = total / values.length || 1;
  for (let index = 0; index < values.length; index += 1) {
    const value = 255 * (1 + (values[index]! / mean - 1) * contrast);
    const offset = index * 4;
    pixels[offset] = value;
    pixels[offset + 1] = value;
    pixels[offset + 2] = value;
  }
  context.putImageData(data, 0, 0);
  return canvas;
};

const cache = new Map<string, Promise<HTMLCanvasElement>>();

export const luminanceCanvas = (id: string, contrast: number) => {
  const key = `${id}:${contrast}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const promise = loadImage(textureUrl(id, "color")).then((image) =>
    luminanceOf(image, contrast),
  );
  cache.set(key, promise);
  return promise;
};
