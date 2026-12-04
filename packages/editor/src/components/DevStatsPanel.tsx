import { formatNumber, t } from "@kvadratura/i18n";
import { Checkbox } from "@kvadratura/ui";
import type { FrameStats } from "../scene/StatsProbe";

type DevStatsPanelProps = {
  stats: FrameStats | null;
  continuous: boolean;
  onContinuousChange: (value: boolean) => void;
};

export function DevStatsPanel({
  stats,
  continuous,
  onContinuousChange,
}: DevStatsPanelProps) {
  const rows = [
    [t("dev.fps"), stats?.fps],
    [t("dev.frameTime"), stats?.frameMs],
    [t("dev.drawCalls"), stats?.drawCalls],
    [t("dev.triangles"), stats?.triangles],
    [t("dev.geometries"), stats?.geometries],
    [t("dev.textures"), stats?.textures],
  ] as const;

  return (
    <div className="absolute top-4 left-4 z-(--z-index-panel) w-64 rounded-md bg-canvas/90 px-3 py-2 text-sm shadow-panel">
      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 tabular-nums">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-ink-muted">{label}</dt>
            <dd className="text-right">
              {value === undefined ? "–" : formatNumber(value, 1)}
            </dd>
          </div>
        ))}
      </dl>
      <Checkbox
        label={t("dev.benchmark")}
        checked={continuous}
        onChange={(event) => onContinuousChange(event.target.checked)}
      />
    </div>
  );
}
