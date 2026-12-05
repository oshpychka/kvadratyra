import { t } from "@kvadratura/i18n";
import { activePlan, roomShapes, type Project } from "@kvadratura/model";
import { Island } from "@kvadratura/ui";
import { useEditorUi } from "../store/editor-ui-store";
import { existingMembers } from "../plan2d/marquee";
import { ApartmentSection } from "./ApartmentSection";
import { GroupSection } from "./GroupSection";
import { ItemSection } from "./item/ItemSection";
import { LightSection } from "./item/LightSection";
import { NewOpeningSection } from "./NewOpeningSection";
import { NewWallSection } from "./NewWallSection";
import { OpeningSection } from "./OpeningSection";
import { RoomSection } from "./RoomSection";
import { WallFinishSection } from "./WallFinishSection";
import { WallSection } from "./WallSection";

export function PropertiesPanel({ project }: { project: Project }) {
  const tool = useEditorUi((state) => state.tool);
  const selection = useEditorUi((state) => state.selection);
  const stored = useEditorUi((state) => state.group);
  const plan = activePlan(project);
  const group = stored && existingMembers(plan, stored);
  const wall =
    selection?.kind === "wall" ? plan.walls[selection.id] : undefined;
  const opening =
    selection?.kind === "opening" ? plan.openings[selection.id] : undefined;
  const item =
    selection?.kind === "item" ? plan.items[selection.id] : undefined;
  const light =
    selection?.kind === "light" ? plan.lights[selection.id] : undefined;
  const roomShape =
    selection?.kind === "room"
      ? roomShapes(plan).find((shape) => shape.room.id === selection.id)
      : undefined;

  return (
    <Island
      role="complementary"
      aria-label={t("panel.label")}
      className="max-h-full w-72 overflow-y-auto py-1"
    >
      {tool === "wall" && <NewWallSection />}
      {(tool === "door" || tool === "window") && (
        <NewOpeningSection key={tool} kind={tool} />
      )}
      {tool === "select" && opening && (
        <OpeningSection key={opening.id} plan={plan} opening={opening} />
      )}
      {tool === "select" && wall && (
        <>
          <WallSection key={wall.id} plan={plan} wall={wall} />
          <WallFinishSection
            key={`${wall.id}-finish`}
            plan={plan}
            wall={wall}
          />
        </>
      )}
      {tool === "select" && roomShape && (
        <RoomSection
          key={roomShape.room.id}
          plan={plan}
          shape={roomShape}
          settings={project.settings}
        />
      )}
      {tool === "select" && item && <ItemSection key={item.id} item={item} />}
      {tool === "select" && light && (
        <LightSection key={light.id} light={light} />
      )}
      {tool === "select" && group && <GroupSection group={group} />}
      {tool === "select" &&
        !group &&
        !wall &&
        !roomShape &&
        !opening &&
        !item &&
        !light && <ApartmentSection settings={project.settings} plan={plan} />}
    </Island>
  );
}
