import type { Project } from "@kvadratura/model";
import { buildTemplate, type TemplatePlan } from "./build-template";
import { oneRoom, threeRooms, twoRooms } from "./layouts";

export type HouseType = "khrushchevka" | "czech" | "stalinka" | "newBuild";

export type ApartmentTemplate = {
  id: string;
  house: HouseType;
  rooms: number;
  plan: TemplatePlan;
};

const khrushchevka = { exteriorThickness: 400, ceilingHeight: 2500 };
const czech = { exteriorThickness: 350, ceilingHeight: 2600 };
const stalinka = { exteriorThickness: 600, ceilingHeight: 3000 };
const newBuild = { exteriorThickness: 400, ceilingHeight: 2700 };

export const apartmentTemplates: ApartmentTemplate[] = [
  {
    id: "khrushchevka-1",
    house: "khrushchevka",
    rooms: 1,
    plan: oneRoom(
      { ...khrushchevka, width: 6400, depth: 5600 },
      { rowY: 3200, hallX: 2200, bathY: 4400 },
      4000,
    ),
  },
  {
    id: "khrushchevka-2",
    house: "khrushchevka",
    rooms: 2,
    plan: twoRooms(
      { ...khrushchevka, width: 8400, depth: 5800 },
      { rowY: 3400, hallX: 2600, bathY: 4600 },
      4800,
    ),
  },
  {
    id: "khrushchevka-3",
    house: "khrushchevka",
    rooms: 3,
    plan: threeRooms(
      { ...khrushchevka, width: 9600, depth: 6600 },
      { rowY: 3400, hallX: 2400, bathY: 4600 },
      4200,
      6800,
    ),
  },
  {
    id: "czech-2",
    house: "czech",
    rooms: 2,
    plan: twoRooms(
      { ...czech, width: 9000, depth: 6400 },
      { rowY: 3800, hallX: 3200, bathY: 5000 },
      5000,
    ),
  },
  {
    id: "czech-3",
    house: "czech",
    rooms: 3,
    plan: threeRooms(
      { ...czech, width: 11400, depth: 7000 },
      { rowY: 3800, hallX: 2800, bathY: 5000 },
      4800,
      8000,
    ),
  },
  {
    id: "stalinka-2",
    house: "stalinka",
    rooms: 2,
    plan: twoRooms(
      { ...stalinka, width: 9400, depth: 7000 },
      { rowY: 4000, hallX: 3400, bathY: 5200 },
      5200,
    ),
  },
  {
    id: "new-build-1",
    house: "newBuild",
    rooms: 1,
    plan: oneRoom(
      { ...newBuild, width: 7400, depth: 6400 },
      { rowY: 3800, hallX: 2400, bathY: 5000 },
      4600,
    ),
  },
  {
    id: "new-build-2",
    house: "newBuild",
    rooms: 2,
    plan: twoRooms(
      { ...newBuild, width: 9400, depth: 6600 },
      { rowY: 3800, hallX: 3000, bathY: 5000 },
      5400,
    ),
  },
  {
    id: "new-build-3",
    house: "newBuild",
    rooms: 3,
    plan: threeRooms(
      { ...newBuild, width: 12000, depth: 7200 },
      { rowY: 4000, hallX: 3000, bathY: 5200 },
      5200,
      8600,
    ),
  },
];

export const createFromTemplate = (
  template: ApartmentTemplate,
  names: { projectName: string; variantName: string },
): Project => buildTemplate(template.plan, names);
