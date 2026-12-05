import { useFrame } from "@react-three/fiber";
import { useState } from "react";
import { useEditorUi } from "../store/editor-ui-store";
import { createFpsWatch } from "./quality";

export function QualityWatch() {
  const [watch] = useState(createFpsWatch);

  useFrame((_, delta) => {
    const ui = useEditorUi.getState();
    if (ui.quality !== "auto" || ui.autoLevel === "low") return;
    if (watch(delta)) ui.lowerAutoLevel();
  });

  return null;
}
