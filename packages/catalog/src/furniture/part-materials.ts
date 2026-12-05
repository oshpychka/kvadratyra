export type PartKind =
  | "fabric"
  | "leather"
  | "wood"
  | "board"
  | "metal"
  | "ceramic"
  | "glass"
  | "stone";

export type PartMaterial = {
  id: string;
  kind: PartKind;
  color: string;
  roughness: number;
  metalness: number;
  texture: { id: string; size: number } | null;
  relief: { id: string; size: number; strength: number } | null;
};

const fabric = (
  id: string,
  color: string,
  relief: "linen" | "boucle" | "jacquard" = "linen",
): PartMaterial => ({
  id,
  kind: "fabric",
  color,
  roughness: 0.95,
  metalness: 0,
  texture: null,
  relief: { id: relief, size: relief === "boucle" ? 120 : 90, strength: 0.8 },
});

const board = (id: string, color: string): PartMaterial => ({
  id,
  kind: "board",
  color,
  roughness: 0.55,
  metalness: 0,
  texture: null,
  relief: null,
});

const wood = (id: string, color: string): PartMaterial => ({
  id,
  kind: "wood",
  color,
  roughness: 0.6,
  metalness: 0,
  texture: { id: "laminate-oak", size: 1200 },
  relief: null,
});

const metal = (id: string, color: string, roughness: number): PartMaterial => ({
  id,
  kind: "metal",
  color,
  roughness,
  metalness: 1,
  texture: null,
  relief: null,
});

export const partMaterials: readonly PartMaterial[] = [
  fabric("fabricGrey", "#9b968e"),
  fabric("fabricSand", "#cbbda6"),
  fabric("fabricMilk", "#e9e3d8", "boucle"),
  fabric("fabricGraphite", "#4a4a4d"),
  fabric("fabricGreen", "#4f6252", "jacquard"),
  fabric("fabricTerracotta", "#a95f43"),
  fabric("fabricBlue", "#53647a"),
  fabric("bedding", "#f2efe9"),
  {
    id: "leatherCognac",
    kind: "leather",
    color: "#8a4f2b",
    roughness: 0.55,
    metalness: 0,
    texture: null,
    relief: { id: "plaster-fine", size: 200, strength: 0.4 },
  },
  {
    id: "leatherBlack",
    kind: "leather",
    color: "#2a2725",
    roughness: 0.5,
    metalness: 0,
    texture: null,
    relief: { id: "plaster-fine", size: 200, strength: 0.4 },
  },
  wood("oak", "#ffffff"),
  wood("oakBleached", "#f3ece0"),
  wood("walnut", "#9a7a62"),
  board("boardWhite", "#f1efea"),
  board("boardBeige", "#d9cbb6"),
  board("boardSage", "#a9b4a1"),
  board("boardGrey", "#8f8b85"),
  board("boardGraphite", "#3b3b3d"),
  metal("metalBlack", "#232323", 0.45),
  metal("chrome", "#e2e2e2", 0.12),
  metal("steel", "#c6c6c4", 0.35),
  metal("brass", "#b08d57", 0.3),
  {
    id: "ceramicWhite",
    kind: "ceramic",
    color: "#f7f7f4",
    roughness: 0.08,
    metalness: 0,
    texture: null,
    relief: null,
  },
  {
    id: "glassClear",
    kind: "glass",
    color: "#dfe8e6",
    roughness: 0.05,
    metalness: 0,
    texture: null,
    relief: null,
  },
  {
    id: "glassBlack",
    kind: "glass",
    color: "#121314",
    roughness: 0.08,
    metalness: 0,
    texture: null,
    relief: null,
  },
  {
    id: "marbleWhite",
    kind: "stone",
    color: "#ffffff",
    roughness: 0.25,
    metalness: 0,
    texture: { id: "stone-marble", size: 1200 },
    relief: null,
  },
  {
    id: "quartzGrey",
    kind: "stone",
    color: "#6f6c68",
    roughness: 0.3,
    metalness: 0,
    texture: null,
    relief: { id: "concrete-plaster", size: 900, strength: 0.3 },
  },
];

export const findPartMaterial = (id: string) =>
  partMaterials.find((material) => material.id === id);

export const partMaterialsOf = (kinds: readonly PartKind[]) =>
  partMaterials.filter((material) => kinds.includes(material.kind));
