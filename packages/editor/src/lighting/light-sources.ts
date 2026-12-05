import type { Light } from "@kvadratura/model";

export const MAX_LIGHT_SOURCES = 8;

export const litLightIds = (lights: readonly Light[]) =>
  new Set(
    lights
      .filter((light) => light.on && light.lumens > 0)
      .sort((a, b) => b.lumens - a.lumens || a.id.localeCompare(b.id))
      .slice(0, MAX_LIGHT_SOURCES)
      .map((light) => light.id),
  );
