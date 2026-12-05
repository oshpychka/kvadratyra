import { wallTypes } from "@kvadratura/catalog";
import { formatLength, t, type MessageKey } from "@kvadratura/i18n";
import { PanelSection } from "@kvadratura/ui";
import { useEditorUi } from "../store/editor-ui-store";
import { WallKindControl } from "./WallKindControl";

const help: MessageKey[] = [
  "panel.drawHelp1",
  "panel.drawHelp2",
  "panel.drawHelp3",
  "panel.drawHelp4",
];

export function NewWallSection() {
  const kind = useEditorUi((state) => state.newWallKind);
  const setKind = useEditorUi((state) => state.setNewWallKind);

  return (
    <PanelSection title={t("panel.newWall")}>
      <WallKindControl value={kind} onChange={setKind} />
      <p className="text-xs text-ink-muted">{t(`wallKindHint.${kind}`)}</p>
      <p className="flex justify-between text-xs text-ink-muted">
        <span>{t("panel.wallThickness")}</span>
        <span className="text-ink tabular-nums">
          {formatLength(wallTypes[kind].thickness)}
        </span>
      </p>
      <ul className="flex flex-col gap-1.5 border-t border-line pt-3 text-xs text-ink-muted">
        {help.map((key) => (
          <li key={key}>{t(key)}</li>
        ))}
      </ul>
    </PanelSection>
  );
}
