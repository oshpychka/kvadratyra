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

export type TabState = "checking" | "active" | "elsewhere";

type ProjectState = {
  history: History | null;
  findings: Finding[];
  blocked: Finding[];
  tab: TabState;
  load: (project: Project) => void;
  setTab: (tab: TabState) => void;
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
    const { history, tab } = get();
    if (history && tab !== "elsewhere") set({ history: update(history) });
  };

  return {
    history: null,
    findings: [],
    blocked: [],
    tab: "active",
    setTab: (tab) => set({ tab }),
    load: (project) =>
      set({
        history: createHistory(updateActivePlan(project, syncRooms)),
        findings: [],
        blocked: [],
      }),
    run: (command) => {
      const { history, tab } = get();
      if (!history || tab === "elsewhere") return false;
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
