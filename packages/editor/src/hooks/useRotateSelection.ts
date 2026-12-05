import { activePlan, updateItem } from "@kvadratura/model";
import { useCallback } from "react";
import { useProjectStore } from "../store/project-store";

export const normalizeAngle = (degrees: number) =>
  ((Math.round(degrees) % 360) + 360) % 360;

export const useRotateSelection = () => {
  const run = useProjectStore((state) => state.run);
  return useCallback(
    (itemId: string, by: number) => {
      const project = useProjectStore.getState().history?.present;
      const item = project && activePlan(project).items[itemId];
      if (!item || item.locked) return;
      run(updateItem(itemId, { rotation: normalizeAngle(item.rotation + by) }));
    },
    [run],
  );
};
