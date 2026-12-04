import type { Finish } from "./schema/primitives";
import type { Baseboard, Ceiling } from "./schema/structure";

export const defaultCeiling: Ceiling = {
  kind: "flat",
  boxWidth: 600,
  boxDrop: 100,
  ledOn: true,
  ledTemperature: 3000,
};

export const defaultBaseboard: Baseboard = {
  kind: "mdf",
  height: 80,
  color: "#f4f2ee",
};

export const createFinish = (
  materialId: string,
  patch: Partial<Omit<Finish, "materialId">> = {},
): Finish => ({
  materialId,
  color: null,
  gloss: null,
  pattern: "straight",
  scale: 100,
  rotation: 0,
  tile: null,
  ...patch,
});
