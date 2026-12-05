import type { RoomType } from "@kvadratura/model";
import type {
  CodeShape,
  FurnitureCategory,
  FurniturePart,
  FurnitureType,
  Range,
  Size,
} from "./furniture-types";
import type { PartKind } from "./part-materials";

const soft: readonly PartKind[] = ["fabric", "leather"];
const solid: readonly PartKind[] = ["wood", "board"];
const legs: readonly PartKind[] = ["wood", "metal"];
const worktop: readonly PartKind[] = ["wood", "stone", "board"];

const part = (material: string, kinds: readonly PartKind[]): FurniturePart => ({
  material,
  kinds,
});

const living: readonly RoomType[] = [
  "living",
  "kitchenLiving",
  "bedroom",
  "kids",
];
const sleeping: readonly RoomType[] = ["bedroom", "kids", "living"];
const kitchens: readonly RoomType[] = ["kitchen", "kitchenLiving"];
const baths: readonly RoomType[] = ["bathroom", "toilet"];
const anywhere: readonly RoomType[] = [];

type Draft = Partial<Omit<FurnitureType, "id" | "category" | "size">> & {
  ranges: { width: Range; depth: Range; height: Range };
};

const item = (
  id: string,
  category: FurnitureCategory,
  size: Size,
  model: CodeShape | { file: string },
  draft: Draft,
): FurnitureType => ({
  id,
  category,
  size,
  rooms: anywhere,
  mount: "floor",
  elevation: 0,
  model:
    typeof model === "string"
      ? { kind: "code", shape: model }
      : { kind: "asset", file: model.file },
  parts: {},
  front: null,
  holds: false,
  heavyOnWall: false,
  role: null,
  ...draft,
});

export const furnitureTypes: readonly FurnitureType[] = [
  item(
    "sofa.double",
    "sofas",
    { width: 1800, depth: 920, height: 820 },
    "sofa",
    {
      rooms: living,
      ranges: { width: [1400, 2200], depth: [800, 1100], height: [700, 1000] },
      parts: { upholstery: part("fabricGrey", soft), legs: part("oak", legs) },
    },
  ),
  item(
    "sofa.triple",
    "sofas",
    { width: 2300, depth: 960, height: 820 },
    "sofa",
    {
      rooms: living,
      ranges: { width: [2000, 2800], depth: [850, 1150], height: [700, 1000] },
      parts: { upholstery: part("fabricSand", soft), legs: part("oak", legs) },
    },
  ),
  item(
    "sofa.corner",
    "sofas",
    { width: 2700, depth: 1650, height: 820 },
    "cornerSofa",
    {
      rooms: living,
      ranges: { width: [2200, 3400], depth: [1400, 2100], height: [700, 1000] },
      parts: {
        upholstery: part("fabricGraphite", soft),
        legs: part("metalBlack", legs),
      },
    },
  ),
  item(
    "armchair.modern",
    "sofas",
    { width: 820, depth: 900, height: 900 },
    { file: "armchair" },
    {
      rooms: living,
      ranges: { width: [700, 950], depth: [750, 1050], height: [750, 1050] },
    },
  ),
  item(
    "armchair.lounge",
    "sofas",
    { width: 900, depth: 1000, height: 1000 },
    { file: "lounge-chair" },
    {
      rooms: living,
      ranges: { width: [800, 1100], depth: [850, 1200], height: [850, 1200] },
    },
  ),
  item("bed.single", "beds", { width: 1000, depth: 2100, height: 950 }, "bed", {
    rooms: sleeping,
    role: "bed",
    ranges: { width: [800, 1300], depth: [1900, 2250], height: [700, 1300] },
    parts: {
      frame: part("fabricSand", ["fabric", "wood", "board"]),
      bedding: part("bedding", ["fabric"]),
    },
  }),
  item(
    "bed.double",
    "beds",
    { width: 1700, depth: 2150, height: 1000 },
    "bed",
    {
      rooms: sleeping,
      role: "bed",
      ranges: { width: [1300, 2100], depth: [1950, 2300], height: [700, 1400] },
      parts: {
        frame: part("fabricGrey", ["fabric", "wood", "board"]),
        bedding: part("bedding", ["fabric"]),
      },
    },
  ),
  item(
    "nightstand",
    "beds",
    { width: 450, depth: 400, height: 500 },
    "nightstand",
    {
      rooms: sleeping,
      holds: true,
      front: { kind: "drawers", reach: 350 },
      ranges: { width: [350, 650], depth: [300, 500], height: [400, 700] },
      parts: { body: part("oak", solid) },
    },
  ),
  item(
    "wardrobe",
    "storage",
    { width: 1200, depth: 600, height: 2400 },
    "wardrobe",
    {
      front: { kind: "doors", reach: 600 },
      ranges: { width: [400, 3600], depth: [450, 700], height: [1800, 2900] },
      parts: {
        body: part("boardWhite", solid),
        handles: part("metalBlack", ["metal"]),
      },
    },
  ),
  item(
    "drawers",
    "storage",
    { width: 900, depth: 450, height: 850 },
    "drawers",
    {
      holds: true,
      front: { kind: "drawers", reach: 400 },
      ranges: { width: [500, 1600], depth: [350, 600], height: [600, 1300] },
      parts: { body: part("oak", solid), handles: part("brass", ["metal"]) },
    },
  ),
  item(
    "shelving",
    "storage",
    { width: 800, depth: 350, height: 1900 },
    "shelving",
    {
      ranges: { width: [400, 1600], depth: [250, 450], height: [800, 2400] },
      parts: { body: part("oakBleached", solid) },
    },
  ),
  item(
    "shelf.wall",
    "storage",
    { width: 800, depth: 250, height: 30 },
    "wallShelf",
    {
      mount: "wall",
      elevation: 1500,
      holds: true,
      heavyOnWall: true,
      ranges: { width: [300, 2000], depth: [150, 400], height: [18, 60] },
      parts: { body: part("oak", solid) },
    },
  ),
  item(
    "tv.stand",
    "storage",
    { width: 1600, depth: 400, height: 450 },
    "tvStand",
    {
      rooms: living,
      holds: true,
      front: { kind: "drawers", reach: 350 },
      ranges: { width: [900, 2400], depth: [300, 550], height: [300, 700] },
      parts: { body: part("walnut", solid), legs: part("metalBlack", legs) },
    },
  ),
  item(
    "table.dining",
    "tables",
    { width: 1400, depth: 800, height: 750 },
    "table",
    {
      rooms: ["kitchen", "kitchenLiving", "living"],
      holds: true,
      ranges: { width: [800, 2400], depth: [600, 1100], height: [700, 780] },
      parts: { top: part("oak", worktop), legs: part("metalBlack", legs) },
    },
  ),
  item("desk", "tables", { width: 1200, depth: 600, height: 750 }, "desk", {
    rooms: ["bedroom", "kids", "living"],
    holds: true,
    ranges: { width: [800, 1800], depth: [500, 800], height: [700, 780] },
    parts: {
      top: part("oakBleached", worktop),
      legs: part("metalBlack", legs),
    },
  }),
  item(
    "table.coffee",
    "tables",
    { width: 1200, depth: 600, height: 390 },
    { file: "coffee-table" },
    {
      rooms: living,
      holds: true,
      ranges: { width: [900, 1400], depth: [450, 750], height: [330, 480] },
    },
  ),
  item(
    "table.coffeeRound",
    "tables",
    { width: 900, depth: 900, height: 420 },
    { file: "coffee-table-round" },
    {
      rooms: living,
      holds: true,
      ranges: { width: [600, 1300], depth: [600, 1300], height: [330, 500] },
    },
  ),
  item(
    "table.side",
    "tables",
    { width: 550, depth: 450, height: 550 },
    { file: "side-table" },
    {
      holds: true,
      ranges: { width: [400, 700], depth: [350, 600], height: [450, 700] },
    },
  ),
  item("chair", "chairs", { width: 450, depth: 520, height: 820 }, "chair", {
    rooms: ["kitchen", "kitchenLiving", "living", "bedroom", "kids"],
    ranges: { width: [380, 600], depth: [420, 620], height: [750, 1000] },
    parts: {
      seat: part("fabricGrey", [...soft, "wood"]),
      legs: part("oak", legs),
    },
  }),
  item(
    "kitchen.base",
    "kitchen",
    { width: 600, depth: 600, height: 900 },
    "kitchenBase",
    {
      rooms: kitchens,
      front: { kind: "doors", reach: 600 },
      holds: true,
      ranges: { width: [150, 1200], depth: [450, 700], height: [850, 950] },
      parts: {
        fronts: part("boardSage", solid),
        worktop: part("oak", worktop),
        handles: part("metalBlack", ["metal"]),
      },
    },
  ),
  item(
    "kitchen.drawers",
    "kitchen",
    { width: 600, depth: 600, height: 900 },
    "kitchenDrawers",
    {
      rooms: kitchens,
      front: { kind: "drawers", reach: 550 },
      holds: true,
      ranges: { width: [300, 1200], depth: [450, 700], height: [850, 950] },
      parts: {
        fronts: part("boardSage", solid),
        worktop: part("oak", worktop),
        handles: part("metalBlack", ["metal"]),
      },
    },
  ),
  item(
    "kitchen.sink",
    "kitchen",
    { width: 800, depth: 600, height: 900 },
    "kitchenSink",
    {
      rooms: kitchens,
      front: { kind: "doors", reach: 600 },
      ranges: { width: [500, 1200], depth: [450, 700], height: [850, 950] },
      parts: {
        fronts: part("boardSage", solid),
        worktop: part("oak", worktop),
        sink: part("steel", ["metal", "stone", "ceramic"]),
      },
    },
  ),
  item(
    "kitchen.wall",
    "kitchen",
    { width: 600, depth: 320, height: 720 },
    "kitchenWall",
    {
      rooms: kitchens,
      mount: "wall",
      elevation: 1450,
      heavyOnWall: true,
      front: { kind: "doors", reach: 350 },
      ranges: { width: [150, 1200], depth: [280, 380], height: [350, 960] },
      parts: {
        fronts: part("boardWhite", solid),
        handles: part("metalBlack", ["metal"]),
      },
    },
  ),
  item(
    "fridge",
    "appliances",
    { width: 600, depth: 650, height: 2000 },
    "fridge",
    {
      rooms: kitchens,
      role: "fridge",
      front: { kind: "doors", reach: 650 },
      ranges: { width: [480, 920], depth: [550, 780], height: [820, 2100] },
      parts: { body: part("steel", ["metal", "board"]) },
    },
  ),
  item(
    "stove.gas",
    "appliances",
    { width: 600, depth: 600, height: 850 },
    "stove",
    {
      rooms: kitchens,
      role: "gasStove",
      front: { kind: "doors", reach: 550 },
      ranges: { width: [500, 900], depth: [500, 650], height: [850, 900] },
      parts: { body: part("steel", ["metal", "board"]) },
    },
  ),
  item(
    "stove.electric",
    "appliances",
    { width: 600, depth: 600, height: 850 },
    "stove",
    {
      rooms: kitchens,
      role: "electricStove",
      front: { kind: "doors", reach: 550 },
      ranges: { width: [500, 900], depth: [500, 650], height: [850, 900] },
      parts: { body: part("boardWhite", ["metal", "board"]) },
    },
  ),
  item(
    "dishwasher",
    "appliances",
    { width: 600, depth: 600, height: 820 },
    "dishwasher",
    {
      rooms: kitchens,
      front: { kind: "doors", reach: 600 },
      ranges: { width: [450, 600], depth: [550, 650], height: [800, 870] },
      parts: { body: part("steel", ["metal", "board"]) },
    },
  ),
  item(
    "washer",
    "appliances",
    { width: 600, depth: 550, height: 850 },
    "washer",
    {
      rooms: ["bathroom", "kitchen", "kitchenLiving", "hallway", "storage"],
      front: { kind: "doors", reach: 550 },
      ranges: { width: [550, 650], depth: [330, 650], height: [800, 900] },
      parts: { body: part("boardWhite", ["metal", "board"]) },
    },
  ),
  item("tv", "appliances", { width: 1230, depth: 80, height: 720 }, "tv", {
    rooms: living,
    mount: "surface",
    ranges: { width: [700, 1900], depth: [40, 300], height: [400, 1100] },
  }),
  item("tv.wall", "appliances", { width: 1230, depth: 40, height: 710 }, "tv", {
    rooms: living,
    mount: "wall",
    elevation: 1000,
    heavyOnWall: true,
    ranges: { width: [700, 1900], depth: [25, 120], height: [400, 1100] },
  }),
  item(
    "radiator",
    "appliances",
    { width: 1000, depth: 100, height: 500 },
    "radiator",
    {
      mount: "wall",
      elevation: 100,
      role: "radiator",
      ranges: { width: [400, 2000], depth: [60, 160], height: [300, 900] },
      parts: { body: part("boardWhite", ["board", "metal"]) },
    },
  ),
  item(
    "toilet",
    "bathroom",
    { width: 380, depth: 650, height: 780 },
    "toilet",
    {
      rooms: baths,
      ranges: { width: [340, 450], depth: [500, 750], height: [700, 850] },
      parts: { body: part("ceramicWhite", ["ceramic"]) },
    },
  ),
  item(
    "vanity",
    "bathroom",
    { width: 600, depth: 460, height: 850 },
    "vanity",
    {
      rooms: baths,
      front: { kind: "drawers", reach: 400 },
      ranges: { width: [400, 1400], depth: [350, 560], height: [800, 900] },
      parts: {
        body: part("oak", solid),
        basin: part("ceramicWhite", ["ceramic", "stone"]),
      },
    },
  ),
  item(
    "bathtub",
    "bathroom",
    { width: 1700, depth: 750, height: 580 },
    "bathtub",
    {
      rooms: ["bathroom"],
      ranges: { width: [1200, 1900], depth: [650, 900], height: [500, 650] },
      parts: { body: part("ceramicWhite", ["ceramic"]) },
    },
  ),
  item(
    "shower",
    "bathroom",
    { width: 900, depth: 900, height: 2000 },
    "shower",
    {
      rooms: ["bathroom"],
      ranges: { width: [700, 1400], depth: [700, 1200], height: [1900, 2300] },
      parts: { frame: part("chrome", ["metal"]) },
    },
  ),
  item("mirror", "bathroom", { width: 600, depth: 25, height: 800 }, "mirror", {
    mount: "wall",
    elevation: 1100,
    ranges: { width: [300, 1800], depth: [15, 60], height: [400, 2000] },
    parts: { frame: part("metalBlack", ["metal", "wood"]) },
  }),
  item("rug", "decor", { width: 2000, depth: 1400, height: 10 }, "rug", {
    role: "rug",
    ranges: { width: [600, 4000], depth: [400, 3000], height: [5, 30] },
    parts: { fabric: part("fabricSand", ["fabric"]) },
  }),
  item(
    "plant",
    "decor",
    { width: 420, depth: 420, height: 650 },
    { file: "potted-plant" },
    { ranges: { width: [200, 700], depth: [200, 700], height: [250, 1000] } },
  ),
  item(
    "vase.round",
    "decor",
    { width: 200, depth: 200, height: 400 },
    { file: "vase-round" },
    {
      mount: "surface",
      ranges: { width: [100, 400], depth: [100, 400], height: [150, 800] },
    },
  ),
  item(
    "vase.tall",
    "decor",
    { width: 110, depth: 110, height: 410 },
    { file: "vase-tall" },
    {
      mount: "surface",
      ranges: { width: [80, 300], depth: [80, 300], height: [150, 800] },
    },
  ),
  item(
    "picture.portrait",
    "decor",
    { width: 600, depth: 20, height: 840 },
    { file: "picture-portrait" },
    {
      mount: "wall",
      elevation: 1200,
      ranges: { width: [300, 1200], depth: [10, 60], height: [400, 1500] },
    },
  ),
  item(
    "picture.landscape",
    "decor",
    { width: 750, depth: 35, height: 500 },
    { file: "picture-landscape" },
    {
      mount: "wall",
      elevation: 1300,
      ranges: { width: [400, 1800], depth: [10, 60], height: [300, 1200] },
    },
  ),
];

export const furnitureCategories: readonly FurnitureCategory[] = [
  "sofas",
  "beds",
  "storage",
  "tables",
  "chairs",
  "kitchen",
  "appliances",
  "bathroom",
  "decor",
];

export const findFurnitureType = (id: string) =>
  furnitureTypes.find((type) => type.id === id);
