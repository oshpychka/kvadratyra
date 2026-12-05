import type { Placing } from "../../store/editor-ui-store";

export type DropTarget = (
  target: NonNullable<Placing>,
  clientX: number,
  clientY: number,
) => boolean;

export const DROP_ATTRIBUTE = "data-catalog-drop";

const targets = new Set<DropTarget>();

export const registerDropTarget = (target: DropTarget) => {
  targets.add(target);
  return () => {
    targets.delete(target);
  };
};

export const dropAt = (
  target: NonNullable<Placing>,
  clientX: number,
  clientY: number,
) => [...targets].some((handle) => handle(target, clientX, clientY));

const dropTargetAt = (clientX: number, clientY: number) =>
  document.elementFromPoint(clientX, clientY)?.closest(`[${DROP_ATTRIBUTE}]`) ??
  null;

export const isOverDropTarget = (clientX: number, clientY: number) =>
  dropTargetAt(clientX, clientY) !== null;

export const isOver = (element: Element, clientX: number, clientY: number) =>
  dropTargetAt(clientX, clientY) === element;
