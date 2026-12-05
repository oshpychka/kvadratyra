import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

const WIDTH = 2048;
const HEIGHT = 512;

const random = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

export const nightCityTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d")!;
  const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#070b16");
  sky.addColorStop(0.7, "#141a2b");
  sky.addColorStop(1, "#2a2630");
  context.fillStyle = sky;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  const next = random(7);
  let x = 0;
  while (x < WIDTH) {
    const width = 60 + next() * 140;
    const height = 120 + next() * 300;
    const top = HEIGHT - height;
    context.fillStyle = next() > 0.5 ? "#0c0f18" : "#10131d";
    context.fillRect(x, top, width, height);
    for (let row = top + 12; row < HEIGHT - 16; row += 18)
      for (let column = x + 8; column < x + width - 10; column += 16) {
        if (next() > 0.32) continue;
        context.fillStyle = next() > 0.25 ? "#ffcf8a" : "#cfe0ff";
        context.globalAlpha = 0.55 + next() * 0.45;
        context.fillRect(column, row, 8, 10);
      }
    context.globalAlpha = 1;
    x += width + 6 + next() * 30;
  }
  for (let lamp = 0; lamp < 90; lamp += 1) {
    context.fillStyle = "#ffb862";
    context.globalAlpha = 0.8;
    context.beginPath();
    context.arc(next() * WIDTH, HEIGHT - 6 - next() * 10, 2.5, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.repeat.x = 4;
  return texture;
};
