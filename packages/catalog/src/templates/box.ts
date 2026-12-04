import {
  activePlan,
  addWall,
  createProject,
  firstLevelId,
  type Command,
  type Point2,
  type Project,
} from "@kvadratura/model";
import { wallTypes } from "../wall-types";

export const BOX_WIDTH = 4000;
export const BOX_DEPTH = 5000;

type BoxNames = { projectName: string; variantName: string };

export const createBoxProject = ({
  projectName,
  variantName,
}: BoxNames): Project => {
  const empty = createProject({ name: projectName, variantName });
  const levelId = firstLevelId(activePlan(empty));
  const height = empty.settings.ceilingHeight;
  const corners: Point2[] = [
    { x: 0, y: 0 },
    { x: BOX_WIDTH, y: 0 },
    { x: BOX_WIDTH, y: BOX_DEPTH },
    { x: 0, y: BOX_DEPTH },
  ];
  const nodeIds = corners.map(() => crypto.randomUUID());
  const withNodes: Project = {
    ...empty,
    variants: empty.variants.map((variant) => ({
      ...variant,
      plan: {
        ...variant.plan,
        nodes: Object.fromEntries(
          corners.map((corner, index) => [
            nodeIds[index]!,
            { id: nodeIds[index]!, levelId, ...corner },
          ]),
        ),
      },
    })),
  };
  const walls: Command[] = nodeIds.map((startNodeId, index) =>
    addWall({
      ...wallTypes.exterior,
      levelId,
      height,
      start: { nodeId: startNodeId },
      end: { nodeId: nodeIds[(index + 1) % nodeIds.length]! },
    }),
  );
  return walls.reduce((project, command) => command.run(project), withNodes);
};
