import { useEffect } from "react";
import {
  useEditorUi,
  type Tool,
  type ViewMode,
} from "../store/editor-ui-store";
import { isTyping } from "./is-typing";
import { useDeleteWall } from "./useDeleteWall";

const toolKeys: Record<string, Tool> = { v: "select", w: "wall" };
const viewKeys: Record<string, ViewMode> = { "1": "plan", "2": "3d" };

export const useEditorShortcuts = () => {
  const { request } = useDeleteWall();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTyping(event.target) || document.querySelector("dialog[open]"))
        return;
      const ui = useEditorUi.getState();
      const key = event.key.toLowerCase();
      const tool = toolKeys[key];
      const view = viewKeys[event.key];
      if (tool) {
        ui.setTool(tool);
        if (tool === "wall") ui.setView("plan");
      } else if (view && !event.shiftKey) {
        ui.setView(view);
      } else if (event.code === "Digit1" && event.shiftKey) {
        ui.requestFit();
      } else if (key === "d") {
        ui.toggleDimensions();
      } else if (event.key === "?") {
        ui.setShortcutsOpen(true);
      } else if (event.key === "=" || event.key === "+") {
        ui.zoomBy(1.25);
      } else if (event.key === "-") {
        ui.zoomBy(0.8);
      } else if (
        (event.key === "Delete" || event.key === "Backspace") &&
        ui.selection
      ) {
        request(ui.selection.id);
      } else if (event.key === "Escape" && ui.tool === "select") {
        ui.select(null);
      } else {
        return;
      }
      event.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [request]);
};
