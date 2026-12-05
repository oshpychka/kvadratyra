import { t } from "@kvadratura/i18n";
import { Island, SegmentedControl } from "@kvadratura/ui";
import { Box, Footprints, Map as PlanIcon, Plane } from "lucide-react";
import { useEditorUi, type ViewMode } from "../store/editor-ui-store";

export function ViewSwitch() {
  const view = useEditorUi((state) => state.view);
  const setView = useEditorUi((state) => state.setView);
  const setTool = useEditorUi((state) => state.setTool);

  const change = (next: ViewMode) => {
    setView(next);
    if (next !== "plan") setTool("select");
  };

  return (
    <Island className="p-1">
      <SegmentedControl<ViewMode>
        label={t("editor.viewMode")}
        size="sm"
        value={view}
        onChange={change}
        options={[
          {
            value: "plan",
            label: t("editor.modePlan"),
            icon: (
              <PlanIcon
                aria-hidden="true"
                className="size-4"
                strokeWidth={1.75}
              />
            ),
          },
          {
            value: "3d",
            label: t("editor.mode3d"),
            icon: (
              <Box aria-hidden="true" className="size-4" strokeWidth={1.75} />
            ),
          },
          {
            value: "fly",
            label: t("editor.modeFly"),
            icon: (
              <Plane aria-hidden="true" className="size-4" strokeWidth={1.75} />
            ),
          },
          {
            value: "walk",
            label: t("editor.modeWalk"),
            icon: (
              <Footprints
                aria-hidden="true"
                className="size-4"
                strokeWidth={1.75}
              />
            ),
          },
        ]}
      />
    </Island>
  );
}
