import { z } from "zod";

export const licenseEntrySchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    kind: z.enum(["font", "texture", "hdri", "model", "icon"]),
    author: z.string().min(1),
    source: z.url(),
    license: z.enum(["OFL-1.1", "CC0-1.0", "ISC", "MIT"]),
  })
  .strict();

export type LicenseEntry = z.infer<typeof licenseEntrySchema>;

export const licenses = [
  {
    id: "font.onest",
    title: "Onest",
    kind: "font",
    author: "The Onest Project Authors",
    source: "https://github.com/simpals/onest",
    license: "OFL-1.1",
  },
  {
    id: "icons.lucide",
    title: "Lucide",
    kind: "icon",
    author: "Lucide Contributors",
    source: "https://lucide.dev",
    license: "ISC",
  },
  {
    id: "texture.laminate-oak",
    title: "Laminate Floor 02",
    kind: "texture",
    author: "Dario Barresi, Charlotte Baglioni",
    source: "https://polyhaven.com/a/laminate_floor_02",
    license: "CC0-1.0",
  },
  {
    id: "texture.parquet-straight",
    title: "Rectangular Parquet",
    kind: "texture",
    author: "Jenelle van Heerden, Sergej Majboroda",
    source: "https://polyhaven.com/a/rectangular_parquet",
    license: "CC0-1.0",
  },
  {
    id: "texture.parquet-herringbone",
    title: "Herringbone Parquet",
    kind: "texture",
    author: "Jenelle van Heerden, Sergej Majboroda",
    source: "https://polyhaven.com/a/herringbone_parquet",
    license: "CC0-1.0",
  },
  {
    id: "texture.parquet-diagonal",
    title: "Diagonal Parquet",
    kind: "texture",
    author: "Jenelle van Heerden, Sergej Majboroda",
    source: "https://polyhaven.com/a/diagonal_parquet",
    license: "CC0-1.0",
  },
  {
    id: "texture.plaster-stucco",
    title: "White Stucco",
    kind: "texture",
    author: "Amal Kumar",
    source: "https://polyhaven.com/a/white_stucco",
    license: "CC0-1.0",
  },
  {
    id: "texture.brick-clean",
    title: "Brick Wall 001",
    kind: "texture",
    author: "Rob Tuytel, Dimitrios Savva",
    source: "https://polyhaven.com/a/brick_wall_001",
    license: "CC0-1.0",
  },
  {
    id: "texture.stone-marble",
    title: "Marble 01",
    kind: "texture",
    author: "Rob Tuytel",
    source: "https://polyhaven.com/a/marble_01",
    license: "CC0-1.0",
  },
  {
    id: "texture.wood-planks",
    title: "Brown Planks 05",
    kind: "texture",
    author: "Rob Tuytel",
    source: "https://polyhaven.com/a/brown_planks_05",
    license: "CC0-1.0",
  },
] as const satisfies readonly LicenseEntry[];
