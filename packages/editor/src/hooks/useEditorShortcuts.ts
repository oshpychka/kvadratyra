import { useEffect } from "react";
import {
  useEditorUi,
  type Tool,
  type ViewMode,
} from "../store/editor-ui-store";
import { isTyping } from "./is-typing";
import { useDeleteSelection } from "./useDeleteSelection";

const toolKeys: Record<string, Tool> = {
  KeyV: "select",
  KeyW: "wall",
  KeyD: "door",
  KeyO: "window",
};
const viewKeys: Record<string, ViewMode> = { Digit1: "plan", Digit2: "3d" };

export const useEditorShortcuts = () => {
  const { request } = useDeleteSelection();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTyping(event.target) || document.querySelector("dialog[open]"))
        return;
      const ui = useEditorUi.getState();
      const tool = toolKeys[event.code];
      const view = viewKeys[event.code];
      if (tool && !event.shiftKey) {
        ui.setTool(tool);
        if (tool !== "select") ui.setView("plan");
      } else if (view && !event.shiftKey) {
        ui.setView(view);
      } else if (event.code === "Digit1" && event.shiftKey) {
        ui.requestFit();
      } else if (event.code === "KeyM") {
        ui.toggleDimensions();
      } else if (
        event.key === "?" ||
        (event.code === "Slash" && event.shiftKey)
      ) {
        ui.setShortcutsOpen(true);
      } else if (event.key === "=" || event.key === "+") {
        ui.zoomBy(1.25);
      } else if (event.key === "-") {
        ui.zoomBy(0.8);
      } else if (
        (event.key === "Delete" || event.key === "Backspace") &&
        ui.selection
      ) {
        request(ui.selection);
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
