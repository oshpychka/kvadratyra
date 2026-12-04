import { t } from "@kvadratura/i18n";
import type { Plan, RoomShape, Settings } from "@kvadratura/model";
import { PanelSection, SegmentedControl } from "@kvadratura/ui";
import { useEditorUi, type RoomTab } from "../store/editor-ui-store";
import { RoomBasics } from "./RoomBasics";
import { RoomCeilingTab } from "./RoomCeilingTab";
import { RoomFloorTab } from "./RoomFloorTab";
import { RoomWallsTab } from "./RoomWallsTab";

const tabs: { value: RoomTab; label: string }[] = [
  { value: "room", label: t("finish.tabRoom") },
  { value: "floor", label: t("finish.tabFloor") },
  { value: "walls", label: t("finish.tabWalls") },
  { value: "ceiling", label: t("finish.tabCeiling") },
];

type RoomSectionProps = { plan: Plan; shape: RoomShape; settings: Settings };

export function RoomSection({ plan, shape, settings }: RoomSectionProps) {
  const tab = useEditorUi((state) => state.roomTab);
  const setTab = useEditorUi((state) => state.setRoomTab);

  return (
    <PanelSection title={t("panel.room")}>
      <SegmentedControl
        label={t("finish.tabs")}
        size="sm"
        stretch
        value={tab}
        options={tabs}
        onChange={setTab}
      />
      {tab === "room" && <RoomBasics shape={shape} settings={settings} />}
      {tab === "floor" && <RoomFloorTab plan={plan} room={shape.room} />}
      {tab === "walls" && <RoomWallsTab plan={plan} shape={shape} />}
      {tab === "ceiling" && <RoomCeilingTab plan={plan} room={shape.room} />}
    </PanelSection>
  );
}
