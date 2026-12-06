import { formatDuration, t } from "@kvadratura/i18n";
import type { Project } from "@kvadratura/model";
import { Button, IconButton, Island, SegmentedControl } from "@kvadratura/ui";
import { Play, Video, X } from "lucide-react";
import { CameraPointList } from "./CameraPointList";
import { useFlythrough, type FlythroughMode } from "./flythrough-store";
import { useFlythroughPlayer } from "./useFlythroughPlayer";
import { useVideoSupport } from "./useVideoSupport";

export function FlythroughPanel({ project }: { project: Project }) {
  const mode = useFlythrough((state) => state.mode);
  const setMode = useFlythrough((state) => state.setMode);
  const start = useFlythrough((state) => state.start);
  const toggleOpen = useFlythrough((state) => state.toggleOpen);
  const player = useFlythroughPlayer(project);
  const supported = useVideoSupport();
  const missing = player
    ? undefined
    : t(mode === "auto" ? "flythrough.noRooms" : "flythrough.needPoints");

  return (
    <Island
      role="dialog"
      aria-label={t("flythrough.open")}
      className="flex w-80 flex-col gap-4 p-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">{t("flythrough.open")}</h2>
        <IconButton
          size="sm"
          label={t("flythrough.close")}
          icon={<X className="size-4" />}
          onClick={toggleOpen}
        />
      </div>
      <SegmentedControl<FlythroughMode>
        label={t("flythrough.mode")}
        value={mode}
        size="sm"
        stretch
        options={[
          { value: "auto", label: t("flythrough.auto") },
          { value: "manual", label: t("flythrough.manual") },
        ]}
        onChange={setMode}
      />
      {mode === "auto" ? (
        <p className="text-sm text-ink-muted">
          {t(player ? "flythrough.autoHint" : "flythrough.noRooms")}
        </p>
      ) : (
        <CameraPointList project={project} />
      )}
      <div className="flex flex-col gap-3 border-t border-line pt-4">
        {player && (
          <p className="text-control text-ink">
            {t("flythrough.duration", {
              value: formatDuration(player.duration),
            })}
          </p>
        )}
        <div className="flex gap-2">
          <Button
            variant="secondary"
            icon={<Play aria-hidden="true" className="size-4" />}
            onClick={() => start("playing")}
            disabledReason={missing}
            className="h-9 flex-1 text-control"
          >
            {t("flythrough.preview")}
          </Button>
          <Button
            icon={<Video aria-hidden="true" className="size-4" />}
            onClick={() => start("recording")}
            loading={supported === null}
            disabledReason={
              missing ??
              (supported === false ? t("flythrough.unsupported") : undefined)
            }
            className="h-9 flex-1 text-control"
          >
            {t("flythrough.record")}
          </Button>
        </div>
        <p className="text-xs text-ink-subtle">{t("flythrough.format")}</p>
      </div>
    </Island>
  );
}
