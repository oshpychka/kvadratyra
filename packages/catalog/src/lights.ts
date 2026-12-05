import type { Host, LightKind } from "@kvadratura/model";

export type LightType = {
  id: string;
  kind: LightKind;
  host: Host["kind"];
  lumens: number;
  colorTemperature: number;
  elevation: number;
  asset: string | null;
};

const light = (
  id: string,
  kind: LightKind,
  host: Host["kind"],
  lumens: number,
  elevation: number,
  asset: string | null = null,
): LightType => ({
  id,
  kind,
  host,
  lumens,
  colorTemperature: 3000,
  elevation,
  asset,
});

export const lightTypes: readonly LightType[] = [
  light("light.pendant", "pendant", "ceiling", 1200, 0, "pendant-lamp"),
  light("light.chandelier", "chandelier", "ceiling", 2400, 0),
  light("light.spot", "spot", "ceiling", 450, 0),
  light("light.track", "track", "ceiling", 1500, 0),
  light("light.sconce", "sconce", "wall", 400, 1700),
  light("light.floorLamp", "floorLamp", "floor", 1000, 0),
  light("light.tableLamp", "tableLamp", "item", 400, 0, "desk-lamp"),
  light("light.ledStrip", "ledStrip", "ceiling", 600, 0),
];

export const findLightType = (id: string) =>
  lightTypes.find((type) => type.id === id);
