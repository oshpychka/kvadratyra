import type { WallpaperDesign } from "@kvadratura/catalog";
import { canvasOf, seeded, shade } from "./canvas";

type Context = CanvasRenderingContext2D;

export const WALLPAPER_PERIOD_MM = 530;

const wrapped = (
  context: Context,
  size: number,
  draw: (x: number, y: number) => void,
) => {
  for (const dx of [-size, 0, size])
    for (const dy of [-size, 0, size]) {
      context.save();
      context.translate(dx, dy);
      draw(0, 0);
      context.restore();
    }
};

const stripes = (context: Context, color: string, size: number) => {
  const band = size / 8;
  for (let index = 0; index < 8; index += 2) {
    context.fillStyle = shade(color, -7);
    context.fillRect(index * band, 0, band, size);
    context.fillStyle = shade(color, -18);
    context.fillRect(index * band + band * 0.12, 0, size * 0.004, size);
    context.fillRect(index * band + band * 0.86, 0, size * 0.004, size);
  }
};

const check = (context: Context, color: string, size: number) => {
  const step = size / 8;
  context.fillStyle = shade(color, -5);
  for (let index = 0; index < 8; index += 2)
    context.fillRect(index * step, 0, step, size);
  context.fillStyle = shade(color, -5, 0.6);
  for (let index = 0; index < 8; index += 2)
    context.fillRect(0, index * step, size, step);
  context.fillStyle = shade(color, -22);
  for (let index = 0; index < 8; index += 1) {
    context.fillRect(index * step, 0, size * 0.003, size);
    context.fillRect(0, index * step, size, size * 0.003);
  }
};

const geometric = (context: Context, color: string, size: number) => {
  const cell = size / 4;
  context.strokeStyle = shade(color, -24);
  context.lineWidth = size * 0.004;
  for (let row = -1; row <= 4; row += 1)
    for (let column = -1; column <= 4; column += 1) {
      const x = column * cell + (row % 2 === 0 ? 0 : cell / 2);
      const y = row * (cell / 2);
      context.beginPath();
      context.moveTo(x, y - cell / 2);
      context.lineTo(x + cell / 2, y);
      context.lineTo(x, y + cell / 2);
      context.lineTo(x - cell / 2, y);
      context.closePath();
      context.stroke();
    }
  context.fillStyle = shade(color, -12);
  for (let row = 0; row < 8; row += 1)
    for (let column = 0; column < 4; column += 1) {
      const x = column * cell + (row % 2 === 0 ? cell / 2 : 0);
      context.beginPath();
      context.arc(x, row * (cell / 2), size * 0.008, 0, Math.PI * 2);
      context.fill();
    }
};

const leaf = (context: Context, length: number, width: number) => {
  context.beginPath();
  context.moveTo(0, 0);
  context.bezierCurveTo(
    width,
    -length * 0.3,
    width * 0.6,
    -length * 0.8,
    0,
    -length,
  );
  context.bezierCurveTo(
    -width * 0.6,
    -length * 0.8,
    -width,
    -length * 0.3,
    0,
    0,
  );
  context.fill();
};

const medallion = (context: Context, x: number, y: number, size: number) => {
  context.save();
  context.translate(x, y);
  for (const side of [1, -1]) {
    context.save();
    context.scale(side, 1);
    context.save();
    context.rotate(0.5);
    leaf(context, size * 0.42, size * 0.16);
    context.restore();
    context.save();
    context.translate(0, size * 0.05);
    context.rotate(2.3);
    leaf(context, size * 0.36, size * 0.13);
    context.restore();
    context.save();
    context.rotate(1.35);
    leaf(context, size * 0.22, size * 0.08);
    context.restore();
    context.restore();
  }
  leaf(context, size * 0.5, size * 0.12);
  context.rotate(Math.PI);
  leaf(context, size * 0.4, size * 0.12);
  context.beginPath();
  context.arc(0, 0, size * 0.05, 0, Math.PI * 2);
  context.fill();
  context.restore();
};

const damask = (context: Context, color: string, size: number) => {
  context.fillStyle = shade(color, -16);
  wrapped(context, size, () => {
    medallion(context, size / 2, size / 2, size * 0.42);
    medallion(context, 0, 0, size * 0.42);
  });
  context.fillStyle = shade(color, 10);
  wrapped(context, size, () => {
    medallion(context, size / 2, 0, size * 0.16);
    medallion(context, 0, size / 2, size * 0.16);
  });
};

const flower = (
  context: Context,
  size: number,
  petal: string,
  heart: string,
) => {
  context.fillStyle = petal;
  for (let index = 0; index < 5; index += 1) {
    context.save();
    context.rotate((index * Math.PI * 2) / 5);
    context.beginPath();
    context.ellipse(
      0,
      -size * 0.55,
      size * 0.32,
      size * 0.5,
      0,
      0,
      Math.PI * 2,
    );
    context.fill();
    context.restore();
  }
  context.fillStyle = heart;
  context.beginPath();
  context.arc(0, 0, size * 0.22, 0, Math.PI * 2);
  context.fill();
};

const floral = (context: Context, color: string, size: number) => {
  const random = seeded(11);
  const spots = Array.from({ length: 14 }, (_, index) => ({
    x: ((index % 4) + 0.5 + (random() - 0.5) * 0.5) * (size / 4),
    y: (Math.floor(index / 4) + 0.5 + (random() - 0.5) * 0.5) * (size / 4),
    turn: random() * Math.PI,
    scale: 0.7 + random() * 0.5,
  }));
  wrapped(context, size, () => {
    for (const spot of spots) {
      context.save();
      context.translate(spot.x, spot.y);
      context.rotate(spot.turn);
      context.fillStyle = shade(color, -26);
      context.save();
      context.translate(size * 0.03, size * 0.02);
      context.rotate(2.2);
      leaf(context, size * 0.07 * spot.scale, size * 0.025 * spot.scale);
      context.restore();
      flower(
        context,
        size * 0.03 * spot.scale,
        shade(color, -18),
        shade(color, -34),
      );
      context.restore();
    }
  });
};

const painters: Record<
  WallpaperDesign,
  (context: Context, color: string, size: number) => void
> = { stripes, check, geometric, damask, floral };

export const drawWallpaper = (
  design: WallpaperDesign,
  color: string,
  size: number,
) => {
  const [canvas, context] = canvasOf(size, size);
  context.fillStyle = color;
  context.fillRect(0, 0, size, size);
  painters[design](context, color, size);
  return canvas;
};
