import { doorInteriorInExterior } from "./rules/door-interior-in-exterior";
import { doorNearCorner } from "./rules/door-near-corner";
import { doorSwingClash } from "./rules/door-swing-clash";
import { finishWrongSurface } from "./rules/finish-wrong-surface";
import { floorWoodInWetRoom } from "./rules/floor-wood-in-wet-room";
import { openingOutsideWall } from "./rules/opening-outside-wall";
import { openingOverlap } from "./rules/opening-overlap";
import { roomTooSmall } from "./rules/room-too-small";
import { wallOverlap } from "./rules/wall-overlap";
import { wallTooShort } from "./rules/wall-too-short";
import type { Rule } from "./types";

export const rules: readonly Rule[] = [
  wallTooShort,
  wallOverlap,
  roomTooSmall,
  openingOutsideWall,
  openingOverlap,
  doorInteriorInExterior,
  doorNearCorner,
  doorSwingClash,
  finishWrongSurface,
  floorWoodInWetRoom,
];
