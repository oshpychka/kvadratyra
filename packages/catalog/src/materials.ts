import { z } from "zod";

export const surfaceSchema = z.enum(["wall", "floor", "ceiling"]);

const hexColor = z.string().regex(/^#[0-9a-f]{6}$/);

export const materialLookSchema = z.enum([
  "plain",
  "photo",
  "tile",
  "wallpaper",
  "slats",
]);

export const wallpaperDesignSchema = z.enum([
  "stripes",
  "check",
  "geometric",
  "damask",
  "floral",
]);

const textureId = z.string().regex(/^[a-z][a-z-]*$/);

export const materialSchema = z
  .object({
    id: z.string().regex(/^[a-z][a-zA-Z]*$/),
    surfaces: z.array(surfaceSchema).min(1),
    wetRoomSafe: z.boolean(),
    baseColor: hexColor,
    roughness: z.number().min(0).max(1),
    look: materialLookSchema,
    group: z.enum(["wallpaper"]).nullable(),
    tintable: z.boolean(),
    glossy: z.boolean(),
    texture: z
      .object({ id: textureId, size: z.number().int().positive() })
      .strict()
      .nullable(),
    detail: z
      .object({
        id: textureId,
        size: z.number().int().positive(),
        contrast: z.number().min(0).max(1),
        normalScale: z.number().min(0).max(2),
      })
      .strict()
      .nullable(),
    design: wallpaperDesignSchema.nullable(),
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
export type WallpaperDesign = z.infer<typeof wallpaperDesignSchema>;
export type Material = z.infer<typeof materialSchema>;

const plain = {
  look: "plain",
  group: null,
  tintable: true,
  glossy: false,
  texture: null,
  detail: null,
  design: null,
  tile: null,
} as const;

const detail = (
  id: string,
  size: number,
  contrast: number,
  normalScale: number,
) => ({ detail: { id, size, contrast, normalScale } });

const photo = (id: string, size: number, tintable = false) => ({
  ...plain,
  look: "photo" as const,
  tintable,
  texture: { id, size },
});

const tile = (
  width: number,
  height: number,
  groutWidth: number,
  groutColor: string,
) => ({
  ...plain,
  look: "tile" as const,
  glossy: true,
  tile: { width, height, groutWidth, groutColor },
});

const paper = detail("plaster-fine", 400, 0.06, 0.5);

const wallpaper = (
  id: string,
  baseColor: string,
  extra: Partial<Material> = {},
) => ({
  id,
  surfaces: ["wall"] as Surface[],
  wetRoomSafe: false,
  baseColor,
  roughness: 0.85,
  ...plain,
  look: "wallpaper" as const,
  group: "wallpaper" as const,
  ...paper,
  ...extra,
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
    ...detail("plaster-fine", 1000, 0.05, 0.3),
  },
  wallpaper("wallpaper", "#e9e3d8"),
  wallpaper("wallpaperStripes", "#e4dccd", { design: "stripes" }),
  wallpaper("wallpaperCheck", "#dfe2dd", { design: "check" }),
  wallpaper("wallpaperGeometric", "#dcd6cb", { design: "geometric" }),
  wallpaper("wallpaperDamask", "#e6dcc8", { design: "damask" }),
  wallpaper("wallpaperFloral", "#e2e5da", { design: "floral" }),
  wallpaper("wallpaperLinen", "#d9d1c3", {
    ...detail("linen", 271, 0.35, 0.9),
  }),
  wallpaper("wallpaperJacquard", "#cdbfab", {
    ...detail("jacquard", 282, 0.3, 1.2),
  }),
  wallpaper("wallpaperConcrete", "#b6b1a9", {
    roughness: 0.8,
    ...detail("concrete-plaster", 1500, 0.9, 0.6),
  }),
  {
    id: "ceramicTile",
    surfaces: ["wall", "floor"],
    wetRoomSafe: true,
    baseColor: "#eeece7",
    roughness: 0.2,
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
    ...detail("plaster-fine", 800, 0.05, 0.15),
  },
  {
    id: "carpet",
    surfaces: ["floor"],
    wetRoomSafe: false,
    baseColor: "#9c958a",
    roughness: 1,
    ...plain,
    ...detail("boucle", 350, 0, 1),
  },
  {
    id: "selfLevelingFloor",
    surfaces: ["floor"],
    wetRoomSafe: true,
    baseColor: "#cfcbc4",
    roughness: 0.25,
    ...plain,
    ...detail("concrete-plaster", 1500, 0.12, 0.1),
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
    ...detail("plaster-fine", 1000, 0.04, 0.2),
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

export const groupMembers = (group: Material["group"]): Material[] =>
  group ? materials.filter((material) => material.group === group) : [];

const wetRooms: readonly string[] = ["bathroom", "toilet", "balcony"];

export const defaultFloorFor = (roomType: string) =>
  wetRooms.includes(roomType) ? "porcelainStoneware" : "laminate";
