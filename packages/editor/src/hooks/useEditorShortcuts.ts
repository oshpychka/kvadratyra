import { activePlan } from "@kvadratura/model";
import { useEffect } from "react";
import { everything } from "../plan2d/marquee";
import { togglePointerLock } from "../walk/pointer-lock";
import {
  useEditorUi,
  type Tool,
  type ViewMode,
} from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";
import { isTyping } from "./is-typing";
import { useDeleteSelection } from "./useDeleteSelection";
import { useDuplicateSelection } from "./useDuplicateSelection";
import { useGroupActions } from "./useGroupActions";
import { useRotateSelection } from "./useRotateSelection";

const toolKeys: Record<string, Tool> = {
  KeyV: "select",
  KeyW: "wall",
  KeyD: "door",
  KeyO: "window",
};
const viewKeys: Record<string, ViewMode> = {
  Digit1: "plan",
  Digit2: "3d",
  Digit3: "fly",
  Digit4: "walk",
};

export const useEditorShortcuts = () => {
  const { request } = useDeleteSelection();
  const rotate = useRotateSelection();
  const duplicate = useDuplicateSelection();
  const { rotate: rotateGroup, requestRemove: requestGroupRemove } =
    useGroupActions();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target) || document.querySelector("dialog[open]"))
        return;
      const ui = useEditorUi.getState();
      const command = event.metaKey || event.ctrlKey;
      if (command && event.code === "KeyD" && !event.altKey) {
        const selection = ui.selection;
        if (selection?.kind !== "item" && selection?.kind !== "light") return;
        event.preventDefault();
        duplicate(selection);
        return;
      }
      if (command && event.code === "KeyA" && ui.view === "plan") {
        const project = useProjectStore.getState().history?.present;
        if (!project) return;
        event.preventDefault();
        ui.selectMany(everything(activePlan(project)));
        return;
      }
      if (command || event.altKey) return;
      const tool = toolKeys[event.code];
      const view = viewKeys[event.code];
      if (ui.view === "walk" || ui.view === "fly") {
        if (view && !event.shiftKey) ui.setView(view);
        else if (event.code === "Tab") togglePointerLock();
        else if (event.key === "Escape") ui.setView("3d");
        else return;
        event.preventDefault();
        return;
      }
      if (tool && !event.shiftKey) {
        ui.setTool(tool);
        if (tool !== "select") ui.setView("plan");
      } else if (view && !event.shiftKey) {
        ui.setView(view);
        if (view !== "plan") ui.setTool("select");
      } else if (event.code === "Digit1" && event.shiftKey) {
        ui.requestFit();
      } else if (event.code === "KeyC" && !event.shiftKey) {
        ui.setCatalogOpen(!ui.catalogOpen);
      } else if (event.code === "KeyR" && ui.group) {
        rotateGroup(!event.shiftKey);
      } else if (event.code === "KeyR" && ui.selection?.kind === "item") {
        rotate(ui.selection.id, event.shiftKey ? -90 : 90);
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
        ui.group
      ) {
        requestGroupRemove();
      } else if (
        (event.key === "Delete" || event.key === "Backspace") &&
        ui.selection
      ) {
        request(ui.selection);
      } else if (event.key === "Escape" && ui.placing) {
        ui.setPlacing(null);
      } else if (event.key === "Escape" && ui.tool === "select") {
        ui.select(null);
      } else {
        return;
      }
      event.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [request, rotate, duplicate, rotateGroup, requestGroupRemove]);
};
