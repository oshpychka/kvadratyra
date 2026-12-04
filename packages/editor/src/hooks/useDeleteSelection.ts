import { activePlan, removeWall } from "@kvadratura/model";
import { useCallback } from "react";
import { useEditorUi } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";

export const useDeleteWall = () => {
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
    (wallId: string) => {
      const project = useProjectStore.getState().history?.present;
      const wall = project && activePlan(project).walls[wallId];
      if (!wall) return;
      if (wall.loadBearing) setPendingDelete(wallId);
      else remove(wallId);
    },
    [remove, setPendingDelete],
  );

  return { request, remove };
};
