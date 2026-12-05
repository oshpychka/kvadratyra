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
import { bedNearWindowOrRadiator } from "./rules/items/bed-near-window-or-radiator";
import { fridgeNearStove } from "./rules/items/fridge-near-stove";
import { heavyOnDrywall } from "./rules/items/heavy-on-drywall";
import { itemAboveCeiling } from "./rules/items/item-above-ceiling";
import { doorBlockedByItem } from "./rules/items/door-blocked-by-item";
import { itemCollision } from "./rules/items/item-collision";
import { itemFrontBlocked } from "./rules/items/item-front-blocked";
import { itemNarrowPassage } from "./rules/items/item-narrow-passage";
import { itemNonStandardSize } from "./rules/items/item-non-standard-size";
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
  doorBlockedByItem,
  finishWrongSurface,
  floorWoodInWetRoom,
  itemCollision,
  itemAboveCeiling,
  itemNarrowPassage,
  itemFrontBlocked,
  fridgeNearStove,
  heavyOnDrywall,
  bedNearWindowOrRadiator,
  itemNonStandardSize,
];
