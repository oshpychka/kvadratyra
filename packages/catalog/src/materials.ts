import { z } from "zod";

export const surfaceSchema = z.enum(["wall", "floor", "ceiling"]);

export const materialSchema = z
  .object({
    id: z.string().regex(/^[a-z][a-zA-Z]*$/),
    surfaces: z.array(surfaceSchema).min(1),
    wetRoomSafe: z.boolean(),
    baseColor: z.string().regex(/^#[0-9a-f]{6}$/),
    roughness: z.number().min(0).max(1),
  })
  .strict();

export type Surface = z.infer<typeof surfaceSchema>;
export type Material = z.infer<typeof materialSchema>;

export const materials = [
  {
    id: "paint",
    surfaces: ["wall", "ceiling"],
    wetRoomSafe: true,
    baseColor: "#f2efe9",
    roughness: 0.9,
  },
  {
    id: "wallpaper",
    surfaces: ["wall"],
    wetRoomSafe: false,
    baseColor: "#e9e3d8",
    roughness: 0.85,
  },
  {
    id: "decorativePlaster",
    surfaces: ["wall"],
    wetRoomSafe: true,
    baseColor: "#ddd6cb",
    roughness: 0.8,
  },
  {
    id: "ceramicTile",
    surfaces: ["wall", "floor"],
    wetRoomSafe: true,
    baseColor: "#e6e4df",
    roughness: 0.3,
  },
  {
    id: "porcelainStoneware",
    surfaces: ["wall", "floor"],
    wetRoomSafe: true,
    baseColor: "#bdb7ad",
    roughness: 0.45,
  },
  {
    id: "laminate",
    surfaces: ["floor"],
    wetRoomSafe: false,
    baseColor: "#b08a62",
    roughness: 0.55,
  },
  {
    id: "parquet",
    surfaces: ["floor"],
    wetRoomSafe: false,
    baseColor: "#a77b4f",
    roughness: 0.5,
  },
  {
    id: "stretchCeilingMatte",
    surfaces: ["ceiling"],
    wetRoomSafe: true,
    baseColor: "#f7f6f3",
    roughness: 0.95,
  },
] as const satisfies readonly Material[];

export type MaterialId = (typeof materials)[number]["id"];

export const findMaterial = (id: string): Material | undefined =>
  materials.find((material) => material.id === id);

export const isMaterialAllowed = (materialId: string, surface: Surface) =>
  findMaterial(materialId)?.surfaces.includes(surface) ?? false;
