import {
  activePlan,
  addItem,
  addLight,
  createId,
  itemAxes,
  type Item,
  type Light,
} from "@kvadratura/model";
import { useCallback } from "react";
import { useEditorUi, type Selection } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";

const LIGHT_STEP = 500;

const besideItem = ({ id: _id, ...item }: Item) => {
  const { right } = itemAxes(item.rotation);
  return {
    ...item,
    locked: false,
    position: {
      ...item.position,
      x: Math.round(item.position.x + right.x * item.size.width),
      y: Math.round(item.position.y + right.y * item.size.width),
    },
  };
};

const besideLight = ({ id: _id, ...light }: Light) => ({
  ...light,
  position: { ...light.position, x: light.position.x + LIGHT_STEP },
  points: light.points.map((point) => ({ ...point, x: point.x + LIGHT_STEP })),
});

export const useDuplicateSelection = () => {
  const run = useProjectStore((state) => state.run);
  const select = useEditorUi((state) => state.select);
  return useCallback(
    (selection: NonNullable<Selection>) => {
      const project = useProjectStore.getState().history?.present;
      if (!project) return;
      const plan = activePlan(project);
      const id = createId();
      const item = selection.kind === "item" && plan.items[selection.id];
      const light = selection.kind === "light" && plan.lights[selection.id];
      const command = item
        ? addItem({ ...besideItem(item), id })
        : light
          ? addLight({ ...besideLight(light), id })
          : null;
      if (command && run(command)) select({ kind: selection.kind, id });
    },
    [run, select],
  );
};
