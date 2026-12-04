import type { Command } from "./commands/command";
import type { Project } from "./schema/project";

export const HISTORY_LIMIT = 100;

export type History = {
  past: Project[];
  present: Project;
  future: Project[];
  transactionStart: Project | null;
};

export const createHistory = (project: Project): History => ({
  past: [],
  present: project,
  future: [],
  transactionStart: null,
});

const pushPast = (past: Project[], project: Project) =>
  [...past, project].slice(-HISTORY_LIMIT);

export const execute = (history: History, command: Command): History => {
  const next = command.run(history.present);
  if (next === history.present) return history;
  if (history.transactionStart) return { ...history, present: next };
  return {
    past: pushPast(history.past, history.present),
    present: next,
    future: [],
    transactionStart: null,
  };
};

export const beginTransaction = (history: History): History =>
  history.transactionStart
    ? history
    : { ...history, transactionStart: history.present };

export const commitTransaction = (history: History): History => {
  const start = history.transactionStart;
  if (!start) return history;
  if (start === history.present) return { ...history, transactionStart: null };
  return {
    past: pushPast(history.past, start),
    present: history.present,
    future: [],
    transactionStart: null,
  };
};

export const cancelTransaction = (history: History): History => {
  const start = history.transactionStart;
  if (!start) return history;
  return { ...history, present: start, transactionStart: null };
};

export const canUndo = (history: History) =>
  !history.transactionStart && history.past.length > 0;

export const canRedo = (history: History) =>
  !history.transactionStart && history.future.length > 0;

export const undo = (history: History): History => {
  const previous = history.past.at(-1);
  if (!previous || history.transactionStart) return history;
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
    transactionStart: null,
  };
};

export const redo = (history: History): History => {
  const [next, ...rest] = history.future;
  if (!next || history.transactionStart) return history;
  return {
    past: pushPast(history.past, history.present),
    present: next,
    future: rest,
    transactionStart: null,
  };
};
