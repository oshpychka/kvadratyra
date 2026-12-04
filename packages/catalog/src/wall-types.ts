import type { WallKind, WallStructureMaterial } from "@kvadratura/model";

type WallType = {
  kind: WallKind;
  loadBearing: boolean;
  structureMaterial: WallStructureMaterial;
  thickness: number;
};

export const wallTypes: Record<WallKind, WallType> = {
  partition: {
    kind: "partition",
    loadBearing: false,
    structureMaterial: "drywall",
    thickness: 100,
  },
  loadBearing: {
    kind: "loadBearing",
    loadBearing: true,
    structureMaterial: "concrete",
    thickness: 200,
  },
  exterior: {
    kind: "exterior",
    loadBearing: true,
    structureMaterial: "concrete",
    thickness: 300,
  },
};
