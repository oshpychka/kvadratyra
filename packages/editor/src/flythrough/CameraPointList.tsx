import { formatNumber, t } from "@kvadratura/i18n";
import {
  activePlan,
  addCameraPoint,
  CAMERA_MAX_POINTS,
  CAMERA_MAX_SPEED,
  CAMERA_MIN_SPEED,
  clearCameraPath,
  removeCameraPoint,
  setCameraSpeed,
  type Project,
} from "@kvadratura/model";
import { Button, IconButton, Slider } from "@kvadratura/ui";
import { Plus, X } from "lucide-react";
import { useProjectStore } from "../store/project-store";
import { readCamera } from "./camera-reader";

const SPEED_STEP = 50;

export function CameraPointList({ project }: { project: Project }) {
  const run = useProjectStore((state) => state.run);
  const path = activePlan(project).cameraPath;

  const add = () => {
    const point = readCamera();
    if (point) run(addCameraPoint(point));
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-ink-muted">{t("flythrough.manualHint")}</p>
      {path.points.length > 0 && (
        <ol className="flex max-h-40 flex-col overflow-y-auto">
          {path.points.map((_, index) => (
            <li
              key={index}
              className="flex h-8 items-center justify-between rounded-sm pl-2 text-control hover:bg-surface"
            >
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-accent" />
                {t("flythrough.point", { number: index + 1 })}
              </span>
              <IconButton
                size="sm"
                label={t("flythrough.removePoint", { number: index + 1 })}
                icon={<X className="size-3.5" />}
                onClick={() => run(removeCameraPoint(index))}
              />
            </li>
          ))}
        </ol>
      )}
      <div className="flex gap-2">
        <Button
          variant="secondary"
          icon={<Plus aria-hidden="true" className="size-4" />}
          onClick={add}
          disabledReason={
            path.points.length >= CAMERA_MAX_POINTS
              ? t("flythrough.maxPoints", { count: CAMERA_MAX_POINTS })
              : undefined
          }
          className="h-9 flex-1 text-control"
        >
          {t("flythrough.addPoint")}
        </Button>
        {path.points.length > 0 && (
          <Button
            variant="ghost"
            onClick={() => run(clearCameraPath())}
            className="h-9 text-control"
          >
            {t("flythrough.clear")}
          </Button>
        )}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-control text-ink-muted">
          {t("flythrough.speed")}
        </span>
        <Slider
          label={t("flythrough.speed")}
          value={path.speed}
          min={CAMERA_MIN_SPEED}
          max={CAMERA_MAX_SPEED}
          step={SPEED_STEP}
          valueText={t("flythrough.speedValue", {
            value: formatNumber(path.speed / 1000, 2),
          })}
          onChange={(speed) => run(setCameraSpeed(speed))}
          className="flex-1"
        />
        <output className="w-16 text-right text-control text-ink-muted tabular-nums">
          {t("flythrough.speedValue", {
            value: formatNumber(path.speed / 1000, 2),
          })}
        </output>
      </div>
    </div>
  );
}
