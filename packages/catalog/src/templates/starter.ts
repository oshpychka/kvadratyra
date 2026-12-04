import { buildTemplate } from "./build-template";

export const STARTER_WIDTH = 4000;
export const STARTER_DEPTH = 5000;

export const createStarterProject = (names: {
  projectName: string;
  variantName: string;
}) =>
  buildTemplate(
    {
      outline: [
        { x: 0, y: 0 },
        { x: STARTER_WIDTH, y: 0 },
        { x: STARTER_WIDTH, y: STARTER_DEPTH },
        { x: 0, y: STARTER_DEPTH },
      ],
      exteriorThickness: 400,
      ceilingHeight: 2700,
      walls: [],
      rooms: [{ at: { x: 2000, y: 2500 }, type: "living" }],
      openings: [
        {
          at: { x: 2000, y: 0 },
          into: { x: 2000, y: 1000 },
          catalogId: "window.double",
        },
        {
          at: { x: 1000, y: STARTER_DEPTH },
          into: { x: 1000, y: 4000 },
          catalogId: "door.entrance",
        },
      ],
    },
    names,
  );
