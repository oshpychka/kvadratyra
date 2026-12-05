import { useCallback, useRef, type PointerEvent } from "react";
import { useEditorUi } from "../../store/editor-ui-store";
import { dropAt } from "./catalog-drag";
import type { CatalogEntry } from "./catalog-entries";

const START_PX = 6;
const DRAGGING_CLASS = "cursor-grabbing";

export const useCatalogDrag = (entry: CatalogEntry) => {
  const dragged = useRef(false);

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      const startX = event.clientX;
      const startY = event.clientY;
      const target = { kind: entry.kind, catalogId: entry.catalogId };
      const ui = useEditorUi.getState();
      dragged.current = false;
      if (event.currentTarget.hasPointerCapture(event.pointerId))
        event.currentTarget.releasePointerCapture(event.pointerId);

      const move = (moveEvent: globalThis.PointerEvent) => {
        const { clientX: x, clientY: y } = moveEvent;
        if (!dragged.current) {
          if (Math.hypot(x - startX, y - startY) < START_PX) return;
          dragged.current = true;
          ui.setPlacing(target);
          document.documentElement.classList.add(DRAGGING_CLASS);
        }
        useEditorUi.getState().setCatalogDrag({ ...target, x, y });
      };

      const up = (upEvent: globalThis.PointerEvent) => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        if (!dragged.current) return;
        document.documentElement.classList.remove(DRAGGING_CLASS);
        const state = useEditorUi.getState();
        state.setCatalogDrag(null);
        const placed =
          upEvent.type === "pointerup" &&
          dropAt(target, upEvent.clientX, upEvent.clientY);
        if (!placed && state.placing?.catalogId === target.catalogId)
          state.setPlacing(null);
      };

      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    },
    [entry.kind, entry.catalogId],
  );

  const wasDragged = () => {
    const value = dragged.current;
    dragged.current = false;
    return value;
  };

  return { onPointerDown, wasDragged };
};
