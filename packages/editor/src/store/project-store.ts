import {
  beginTransaction,
  cancelTransaction,
  commitTransaction,
  createHistory,
  diffProjects,
  execute,
  redo,
  syncRooms,
  undo,
  updateActivePlan,
  type Command,
  type History,
  type Project,
} from "@kvadratura/model";
import { findBlockingErrors, rules, type Finding } from "@kvadratura/rules";
import { create } from "zustand";

type ProjectState = {
  history: History | null;
  findings: Finding[];
  blocked: Finding[];
  load: (project: Project) => void;
  run: (command: Command) => boolean;
  undo: () => void;
  redo: () => void;
  beginTransaction: () => void;
  commitTransaction: () => void;
  cancelTransaction: () => void;
  setFindings: (findings: Finding[]) => void;
  clearBlocked: () => void;
};

export const useProjectStore = create<ProjectState>((set, get) => {
  const updateHistory = (update: (history: History) => History) => {
    const { history } = get();
    if (history) set({ history: update(history) });
  };

  return {
    history: null,
    findings: [],
    blocked: [],
    load: (project) =>
      set({
        history: createHistory(updateActivePlan(project, syncRooms)),
        findings: [],
        blocked: [],
      }),
    run: (command) => {
      const { history } = get();
      if (!history) return false;
      const next = execute(history, command);
      if (next === history) return true;
      const errors = findBlockingErrors(
        rules,
        next.present,
        diffProjects(history.present, next.present),
      );
      if (errors.length > 0) {
        set({ blocked: errors });
        return false;
      }
      set({ history: next, blocked: [] });
      return true;
    },
    undo: () => updateHistory(undo),
    redo: () => updateHistory(redo),
    beginTransaction: () => updateHistory(beginTransaction),
    commitTransaction: () => updateHistory(commitTransaction),
    cancelTransaction: () => updateHistory(cancelTransaction),
    setFindings: (findings) => set({ findings }),
    clearBlocked: () => set({ blocked: [] }),
  };
});

export const selectProject = (state: ProjectState) =>
  state.history?.present ?? null;
