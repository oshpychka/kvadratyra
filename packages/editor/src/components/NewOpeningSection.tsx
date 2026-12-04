import { findOpeningType } from "@kvadratura/catalog";
import { formatLength, t } from "@kvadratura/i18n";
import { PanelSection } from "@kvadratura/ui";
import { useEditorUi } from "../store/editor-ui-store";
import { OpeningTypeSelect } from "./OpeningTypeSelect";

export function NewOpeningSection({ kind }: { kind: "door" | "window" }) {
  const typeId = useEditorUi((state) =>
    kind === "door" ? state.doorTypeId : state.windowTypeId,
  );
  const setOpeningType = useEditorUi((state) => state.setOpeningType);
  const type = findOpeningType(typeId);

  return (
    <PanelSection
      title={t(kind === "door" ? "panel.newDoor" : "panel.newWindow")}
    >
      <OpeningTypeSelect
        kind={kind}
        value={typeId}
        onChange={(id) => setOpeningType(kind, id)}
      />
      {type && (
        <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-xs text-ink-muted">
          <dt>{t("panel.openingWidth")}</dt>
          <dd className="text-ink tabular-nums">{formatLength(type.width)}</dd>
          <dt>{t("panel.openingHeight")}</dt>
          <dd className="text-ink tabular-nums">{formatLength(type.height)}</dd>
          {kind === "window" && (
            <>
              <dt>{t("panel.sillHeight")}</dt>
              <dd className="text-ink tabular-nums">
                {formatLength(type.sillHeight)}
              </dd>
            </>
          )}
        </dl>
      )}
      <p className="border-t border-line pt-3 text-xs text-ink-muted">
        {t("panel.placeHelp")}
      </p>
    </PanelSection>
  );
}
