import { useFrame } from "@react-three/fiber";
import { useState } from "react";
import { useEditorUi } from "../store/editor-ui-store";
import { createFpsWatch, respondToSlowFrames } from "./quality";

export function QualityWatch() {
  const [watch] = useState(createFpsWatch);

  useFrame((_, delta) => {
    if (!watch(delta)) return;
    const ui = useEditorUi.getState();
    const response = respondToSlowFrames(ui.quality, ui.autoLevel);
    if (response === "lowerAuto") ui.lowerAutoLevel();
    else if (response === "suggest" && ui.heavyHint === "hidden")
      ui.setHeavyHint("shown");
  });

  return null;
}
