import { activePlan, type Project } from "@kvadratura/model";
import { useMemo } from "react";
import { autoShots } from "./auto-shots";
import { manualPlayer, shotsPlayer } from "./flythrough-player";
import { useFlythrough } from "./flythrough-store";

export const useFlythroughPlayer = (project: Project) => {
  const mode = useFlythrough((state) => state.mode);
  const plan = activePlan(project);
  const auto = useMemo(() => shotsPlayer(autoShots(plan)), [plan]);
  const manual = useMemo(
    () => manualPlayer(plan.cameraPath.points, plan.cameraPath.speed),
    [plan.cameraPath],
  );
  return mode === "auto" ? auto : manual;
};
