import {
  activePlan,
  removeItem,
  removeLight,
  removeOpening,
  removeWall,
} from "@kvadratura/model";
import { useCallback } from "react";
import { useEditorUi, type Selection } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";

export const useDeleteSelection = () => {
  const run = useProjectStore((state) => state.run);
  const select = useEditorUi((state) => state.select);
  const setPendingDelete = useEditorUi((state) => state.setPendingDelete);

  const remove = useCallback(
    (wallId: string) => {
      if (run(removeWall(wallId))) select(null);
      setPendingDelete(null);
    },
    [run, select, setPendingDelete],
  );

  const request = useCallback(
    (selection: NonNullable<Selection>) => {
      const direct =
        selection.kind === "opening"
          ? removeOpening(selection.id)
          : selection.kind === "item"
            ? removeItem(selection.id)
            : selection.kind === "light"
              ? removeLight(selection.id)
              : null;
      if (direct) {
        if (run(direct)) select(null);
        return;
      }
      if (selection.kind !== "wall") return;
      const project = useProjectStore.getState().history?.present;
      const wall = project && activePlan(project).walls[selection.id];
      if (!wall) return;
      if (wall.loadBearing) setPendingDelete(wall.id);
      else remove(wall.id);
    },
    [remove, run, select, setPendingDelete],
  );

  return { request, remove };
};
