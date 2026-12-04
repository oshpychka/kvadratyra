import type { Project } from "@kvadratura/model";
import { useCallback } from "react";
import { saveProject } from "../storage/project-db";
import { useEditorUi } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";

export const useReplaceProject = () => {
  const load = useProjectStore((state) => state.load);
  const select = useEditorUi((state) => state.select);
  const requestFit = useEditorUi((state) => state.requestFit);

  return useCallback(
    async (next: Project) => {
      const current = useProjectStore.getState().history?.present;
      if (current) await saveProject(current).catch(() => undefined);
      select(null);
      load(next);
      requestFit();
      await saveProject(next).catch(() => undefined);
    },
    [load, requestFit, select],
  );
};
