import { t } from "@kvadratura/i18n";
import { activePlan, type Project } from "@kvadratura/model";
import { Island } from "@kvadratura/ui";
import { useEditorUi } from "../store/editor-ui-store";
import { ApartmentSection } from "./ApartmentSection";
import { NewWallSection } from "./NewWallSection";
import { WallSection } from "./WallSection";

export function PropertiesPanel({ project }: { project: Project }) {
  const tool = useEditorUi((state) => state.tool);
  const selection = useEditorUi((state) => state.selection);
  const plan = activePlan(project);
  const wall = selection ? plan.walls[selection.id] : undefined;

  return (
    <Island
      role="complementary"
      aria-label={t("panel.label")}
      className="max-h-full w-72 overflow-y-auto py-1"
    >
      {tool === "wall" && <NewWallSection />}
      {tool === "select" && wall && (
        <WallSection key={wall.id} plan={plan} wall={wall} />
      )}
      {tool === "select" && !wall && (
        <ApartmentSection settings={project.settings} />
      )}
    </Island>
  );
}
