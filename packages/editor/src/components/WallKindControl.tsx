import { t } from "@kvadratura/i18n";
import type { WallKind } from "@kvadratura/model";
import { SegmentedControl } from "@kvadratura/ui";

const kinds: WallKind[] = ["partition", "loadBearing", "exterior"];

type WallKindControlProps = {
  value: WallKind;
  onChange: (kind: WallKind) => void;
};

export function WallKindControl({ value, onChange }: WallKindControlProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-ink-muted">
        {t("panel.wallType")}
      </span>
      <SegmentedControl<WallKind>
        label={t("panel.wallType")}
        size="sm"
        stretch
        value={value}
        onChange={onChange}
        options={kinds.map((kind) => ({
          value: kind,
          label: t(`wallKind.${kind}`),
        }))}
      />
    </div>
  );
}
