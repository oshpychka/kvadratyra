import {
  activePlan,
  groupOrigin,
  removeGroup,
  rotateGroup,
  updateItem,
  type Command,
  type Group,
} from "@kvadratura/model";
import { useCallback } from "react";
import { useEditorUi } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";

const currentPlan = () => {
  const project = useProjectStore.getState().history?.present;
  return project ? activePlan(project) : null;
};

const lockCommand = (group: Group, locked: boolean): Command => ({
  name: "lockGroup",
  run: (project) =>
    group.itemIds.reduce(
      (current, id) => updateItem(id, { locked }).run(current),
      project,
    ),
});

export const groupLocked = (group: Group) => {
  const plan = currentPlan();
  return Boolean(
    plan &&
    groupOrigin(plan, group).items.some(({ id }) => plan.items[id]?.locked),
  );
};

export const useGroupActions = () => {
  const run = useProjectStore((state) => state.run);

  const rotate = useCallback(
    (clockwise: boolean) => {
      const group = useEditorUi.getState().group;
      const plan = currentPlan();
      if (!group || !plan || groupLocked(group)) return;
      run(rotateGroup(groupOrigin(plan, group), clockwise));
    },
    [run],
  );

  const remove = useCallback(() => {
    const ui = useEditorUi.getState();
    ui.setConfirmGroupDelete(false);
    if (ui.group && run(removeGroup(ui.group))) ui.setGroup(null);
  }, [run]);

  const requestRemove = useCallback(() => {
    const ui = useEditorUi.getState();
    const plan = currentPlan();
    if (!ui.group || !plan) return;
    const heavy = ui.group.wallIds.some((id) => plan.walls[id]?.loadBearing);
    if (heavy) ui.setConfirmGroupDelete(true);
    else remove();
  }, [remove]);

  const setLocked = useCallback(
    (locked: boolean) => {
      const group = useEditorUi.getState().group;
      if (group) run(lockCommand(group, locked));
    },
    [run],
  );

  return { rotate, remove, requestRemove, setLocked };
};
