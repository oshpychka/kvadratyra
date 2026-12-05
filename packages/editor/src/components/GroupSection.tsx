import { t, tCount } from "@kvadratura/i18n";
import type { Group } from "@kvadratura/model";
import { buttonStyles, cx, PanelSection } from "@kvadratura/ui";
import { Trash2, X } from "lucide-react";
import { groupLocked, useGroupActions } from "../hooks/useGroupActions";
import { useEditorUi } from "../store/editor-ui-store";

const ACTION = "h-8 justify-start gap-2 px-2 text-control";

export function GroupSection({ group }: { group: Group }) {
  const setGroup = useEditorUi((state) => state.setGroup);
  const { requestRemove } = useGroupActions();
  const counts = [
    group.wallIds.length > 0 && tCount("plural.walls", group.wallIds.length),
    group.openingIds.length > 0 &&
      tCount("plural.openings", group.openingIds.length),
    group.itemIds.length > 0 && tCount("plural.items", group.itemIds.length),
    group.lightIds.length > 0 && tCount("plural.lights", group.lightIds.length),
  ].filter(Boolean);

  return (
    <PanelSection title={t("group.title")}>
      <p className="text-sm text-ink">{counts.join(", ")}</p>
      <p className="text-xs text-ink-muted">
        {t(groupLocked(group) ? "group.lockedHint" : "group.help")}
      </p>
      <div className="flex flex-col">
        <button
          type="button"
          onClick={() => setGroup(null)}
          className={cx(buttonStyles("ghost"), ACTION)}
        >
          <X aria-hidden="true" className="size-4" />
          {t("group.clear")}
        </button>
        <button
          type="button"
          onClick={requestRemove}
          className={cx(
            buttonStyles("ghost"),
            ACTION,
            "text-error hover:bg-error-soft active:bg-error-soft",
          )}
        >
          <Trash2 aria-hidden="true" className="size-4" />
          {t("group.delete")}
        </button>
      </div>
    </PanelSection>
  );
}
