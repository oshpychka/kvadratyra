export type OpeningKind = "door" | "window";

export type OpeningMotion =
  "swing" | "swingDouble" | "slide" | "pocket" | "fold" | "fixed" | "sash";

export type OpeningType = {
  id: string;
  kind: OpeningKind;
  motion: OpeningMotion;
  widths: number[];
  width: number;
  height: number;
  sillHeight: number;
  interior: boolean;
  sashes: number;
};

const door = (
  id: string,
  motion: OpeningMotion,
  widths: number[],
  width: number,
  height: number,
  interior: boolean,
): OpeningType => ({
  id,
  kind: "door",
  motion,
  widths,
  width,
  height,
  sillHeight: 0,
  interior,
  sashes: motion === "swingDouble" ? 2 : 1,
});

const windowType = (
  id: string,
  sashes: number,
  width: number,
  height: number,
  sillHeight: number,
): OpeningType => ({
  id,
  kind: "window",
  motion: "sash",
  widths: [],
  width,
  height,
  sillHeight,
  interior: false,
  sashes,
});

export const openingTypes: OpeningType[] = [
  door("door.swing", "swing", [600, 700, 800, 900], 800, 2000, true),
  door("door.double", "swingDouble", [1200, 1400, 1600], 1200, 2000, true),
  door("door.sliding", "slide", [600, 700, 800, 900], 800, 2000, true),
  door("door.pocket", "pocket", [600, 700, 800, 900], 800, 2000, true),
  door("door.folding", "fold", [600, 700, 800, 900], 800, 2000, true),
  door("door.entrance", "swing", [860, 900, 960], 900, 2050, false),
  door("door.balcony", "swing", [700, 750, 800], 750, 2100, false),
  windowType("window.single", 1, 600, 1400, 850),
  windowType("window.double", 2, 1300, 1400, 850),
  windowType("window.triple", 3, 2000, 1400, 850),
  windowType("window.panoramic", 3, 2500, 2000, 400),
  windowType("window.floor", 3, 2500, 2500, 0),
];

export const findOpeningType = (id: string) =>
  openingTypes.find((type) => type.id === id);

export const openingTypesOf = (kind: OpeningKind) =>
  openingTypes.filter((type) => type.kind === kind);
