import type { Finish } from "@kvadratura/model";
import { canvasOf, seeded, shade } from "./canvas";

type Tile = NonNullable<Finish["tile"]>;

const PX_PER_MM = 1;
const MAX_PX = 1024;
const BEVEL_MM = 2.5;
const RELIEF = 2.2;

type Cell = { x: number; y: number; width: number; height: number };

const cellsOf = (tile: Tile, px: number, offset: boolean) => {
  const stepX = (tile.width + tile.groutWidth) * px;
  const stepY = (tile.height + tile.groutWidth) * px;
  const grout = tile.groutWidth * px;
  const cells: Cell[] = [];
  const rows = offset ? 2 : 1;
  for (let row = 0; row < rows; row += 1) {
    const shift = row % 2 === 1 ? stepX / 2 : 0;
    for (const start of [shift - stepX, shift])
      cells.push({
        x: start + grout / 2,
        y: row * stepY + grout / 2,
        width: tile.width * px,
        height: tile.height * px,
      });
  }
  return cells;
};

const heightField = (
  cells: Cell[],
  width: number,
  height: number,
  bevel: number,
) => {
  const field = new Float32Array(width * height);
  for (const cell of cells)
    for (
      let y = Math.max(0, Math.floor(cell.y));
      y < Math.min(height, cell.y + cell.height);
      y += 1
    )
      for (
        let x = Math.max(0, Math.floor(cell.x));
        x < Math.min(width, cell.x + cell.width);
        x += 1
      ) {
        const edge = Math.min(
          x - cell.x + 0.5,
          cell.x + cell.width - x - 0.5,
          y - cell.y + 0.5,
          cell.y + cell.height - y - 0.5,
        );
        field[y * width + x] = Math.max(
          field[y * width + x]!,
          Math.min(1, edge / bevel),
        );
      }
  return field;
};

const normalCanvas = (field: Float32Array, width: number, height: number) => {
  const [canvas, context] = canvasOf(width, height);
  const image = context.createImageData(width, height);
  const at = (x: number, y: number) =>
    field[((y + height) % height) * width + ((x + width) % width)]!;
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * RELIEF;
      const dy = (at(x, y + 1) - at(x, y - 1)) * RELIEF;
      const length = Math.hypot(dx, dy, 1);
      const index = (y * width + x) * 4;
      image.data[index] = ((-dx / length) * 0.5 + 0.5) * 255;
      image.data[index + 1] = ((dy / length) * 0.5 + 0.5) * 255;
      image.data[index + 2] = ((1 / length) * 0.5 + 0.5) * 255;
      image.data[index + 3] = 255;
    }
  context.putImageData(image, 0, 0);
  return canvas;
};

export const tileMaps = (
  tile: Tile,
  color: string,
  offset: boolean,
  roughness: number,
) => {
  const periodX = tile.width + tile.groutWidth;
  const periodY = (tile.height + tile.groutWidth) * (offset ? 2 : 1);
  const px = Math.min(PX_PER_MM, MAX_PX / Math.max(periodX, periodY));
  const width = Math.max(4, Math.round(periodX * px));
  const height = Math.max(4, Math.round(periodY * px));
  const cells = cellsOf(tile, px, offset);
  const random = seeded(Math.round(tile.width * 7 + tile.height));

  const [map, colorContext] = canvasOf(width, height);
  colorContext.fillStyle = tile.groutColor;
  colorContext.fillRect(0, 0, width, height);
  for (const cell of cells) {
    colorContext.fillStyle = shade(color, Math.round((random() - 0.5) * 8));
    colorContext.fillRect(cell.x, cell.y, cell.width, cell.height);
  }

  const [rough, roughContext] = canvasOf(width, height);
  roughContext.fillStyle = "rgb(235 235 235)";
  roughContext.fillRect(0, 0, width, height);
  const level = Math.round(roughness * 255);
  roughContext.fillStyle = `rgb(${level} ${level} ${level})`;
  for (const cell of cells)
    roughContext.fillRect(cell.x, cell.y, cell.width, cell.height);

  const field = heightField(cells, width, height, Math.max(1, BEVEL_MM * px));
  return {
    map,
    normalMap: normalCanvas(field, width, height),
    roughnessMap: rough,
    period: [periodX, periodY] as [number, number],
  };
};
