import { z } from "zod";

export const surfaceSchema = z.enum(["wall", "floor", "ceiling"]);

const hexColor = z.string().regex(/^#[0-9a-f]{6}$/);

export const materialLookSchema = z.enum([
  "plain",
  "photo",
  "tile",
  "wallpaper",
  "carpet",
  "slats",
]);

export const materialSchema = z
  .object({
    id: z.string().regex(/^[a-z][a-zA-Z]*$/),
    surfaces: z.array(surfaceSchema).min(1),
    wetRoomSafe: z.boolean(),
    baseColor: hexColor,
    roughness: z.number().min(0).max(1),
    look: materialLookSchema,
    tintable: z.boolean(),
    glossy: z.boolean(),
    texture: z
      .object({
        id: z.string().regex(/^[a-z][a-z-]*$/),
        size: z.number().int().positive(),
      })
      .strict()
      .nullable(),
    tile: z
      .object({
        width: z.number().int().positive(),
        height: z.number().int().positive(),
        groutWidth: z.number().int().min(0),
        groutColor: hexColor,
      })
      .strict()
      .nullable(),
  })
  .strict();

export type Surface = z.infer<typeof surfaceSchema>;
export type MaterialLook = z.infer<typeof materialLookSchema>;
export type Material = z.infer<typeof materialSchema>;

const plain = {
  look: "plain",
  tintable: true,
  glossy: false,
  texture: null,
  tile: null,
} as const;

const photo = (id: string, size: number, tintable = false) => ({
  look: "photo" as const,
  tintable,
  glossy: false,
  texture: { id, size },
  tile: null,
});

const tile = (
  width: number,
  height: number,
  groutWidth: number,
  groutColor: string,
) => ({
  look: "tile" as const,
  tintable: true,
  glossy: true,
  texture: null,
  tile: { width, height, groutWidth, groutColor },
});

export const materials = [
  {
    id: "paint",
    surfaces: ["wall", "ceiling"],
    wetRoomSafe: true,
    baseColor: "#f2efe9",
    roughness: 0.9,
    ...plain,
    glossy: true,
  },
  {
    id: "wallpaper",
    surfaces: ["wall"],
    wetRoomSafe: false,
    baseColor: "#e9e3d8",
    roughness: 0.85,
    ...plain,
    look: "wallpaper",
  },
  {
    id: "ceramicTile",
    surfaces: ["wall", "floor"],
    wetRoomSafe: true,
    baseColor: "#eeece7",
    roughness: 0.25,
    ...tile(200, 300, 2, "#d9d5cd"),
  },
  {
    id: "porcelainStoneware",
    surfaces: ["wall", "floor"],
    wetRoomSafe: true,
    baseColor: "#bdb7ad",
    roughness: 0.4,
    ...tile(600, 600, 2, "#a8a298"),
  },
  {
    id: "decorativePlaster",
    surfaces: ["wall", "ceiling"],
    wetRoomSafe: true,
    baseColor: "#ece7de",
    roughness: 0.8,
    ...photo("plaster-stucco", 2000, true),
  },
  {
    id: "wallPanels",
    surfaces: ["wall"],
    wetRoomSafe: false,
    baseColor: "#b5926b",
    roughness: 0.6,
    ...photo("wood-planks", 1000),
  },
  {
    id: "stone",
    surfaces: ["wall", "floor"],
    wetRoomSafe: true,
    baseColor: "#e8e5df",
    roughness: 0.3,
    ...photo("stone-marble", 1500),
  },
  {
    id: "brick",
    surfaces: ["wall"],
    wetRoomSafe: false,
    baseColor: "#a65c45",
    roughness: 0.85,
    ...photo("brick-clean", 3000),
  },
  {
    id: "laminate",
    surfaces: ["floor"],
    wetRoomSafe: false,
    baseColor: "#b08a62",
    roughness: 0.55,
    ...photo("laminate-oak", 1700),
  },
  {
    id: "parquet",
    surfaces: ["floor"],
    wetRoomSafe: false,
    baseColor: "#a77b4f",
    roughness: 0.5,
    ...photo("parquet-straight", 2250),
  },
  {
    id: "linoleum",
    surfaces: ["floor"],
    wetRoomSafe: true,
    baseColor: "#c9bfae",
    roughness: 0.6,
    ...plain,
  },
  {
    id: "carpet",
    surfaces: ["floor"],
    wetRoomSafe: false,
    baseColor: "#9c958a",
    roughness: 1,
    ...plain,
    look: "carpet",
  },
  {
    id: "selfLevelingFloor",
    surfaces: ["floor"],
    wetRoomSafe: true,
    baseColor: "#cfcbc4",
    roughness: 0.25,
    ...plain,
  },
  {
    id: "stretchCeilingMatte",
    surfaces: ["ceiling"],
    wetRoomSafe: true,
    baseColor: "#f7f6f3",
    roughness: 0.95,
    ...plain,
  },
  {
    id: "stretchCeilingGloss",
    surfaces: ["ceiling"],
    wetRoomSafe: true,
    baseColor: "#f7f6f3",
    roughness: 0.08,
    ...plain,
  },
  {
    id: "drywallCeiling",
    surfaces: ["ceiling"],
    wetRoomSafe: false,
    baseColor: "#f4f2ee",
    roughness: 0.9,
    ...plain,
    glossy: true,
  },
  {
    id: "slatCeiling",
    surfaces: ["ceiling"],
    wetRoomSafe: true,
    baseColor: "#c9a47a",
    roughness: 0.6,
    ...plain,
    look: "slats",
  },
] as const satisfies readonly Material[];

export type MaterialId = (typeof materials)[number]["id"];

export const parquetTextures = {
  straight: { id: "parquet-straight", size: 2250 },
  offset: { id: "parquet-straight", size: 2250 },
  diagonal: { id: "parquet-diagonal", size: 2360 },
  herringbone: { id: "parquet-herringbone", size: 3400 },
} as const;

export const findMaterial = (id: string): Material | undefined =>
  materials.find((material) => material.id === id);

export const isMaterialAllowed = (materialId: string, surface: Surface) =>
  findMaterial(materialId)?.surfaces.includes(surface) ?? false;

export const materialsFor = (surface: Surface): Material[] =>
  materials.filter((material) =>
    (material.surfaces as readonly Surface[]).includes(surface),
  );

const wetRooms: readonly string[] = ["bathroom", "toilet", "balcony"];

export const defaultFloorFor = (roomType: string) =>
  wetRooms.includes(roomType) ? "porcelainStoneware" : "laminate";
