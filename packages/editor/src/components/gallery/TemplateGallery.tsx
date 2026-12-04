import {
  apartmentTemplates,
  createFromTemplate,
  createStarterProject,
  type ApartmentTemplate,
  type HouseType,
} from "@kvadratura/catalog";
import { formatArea, roomsCount, t } from "@kvadratura/i18n";
import { activePlan, roomShapes, type Project } from "@kvadratura/model";
import { Dialog, SegmentedControl } from "@kvadratura/ui";
import { useMemo, useState } from "react";
import { TemplateCard } from "./TemplateCard";

type GalleryProps = {
  open: boolean;
  onClose: () => void;
  onPick: (project: Project) => void;
};

type HouseFilter = HouseType | "any";
type RoomsFilter = "any" | "1" | "2" | "3";

const houses: HouseFilter[] = [
  "any",
  "khrushchevka",
  "czech",
  "stalinka",
  "newBuild",
];
const roomFilters: RoomsFilter[] = ["any", "1", "2", "3"];

const names = (projectName = t("project.defaultName")) => ({
  projectName,
  variantName: t("project.defaultVariant"),
});

const titleOf = (template: ApartmentTemplate) =>
  `${t(`house.${template.house}`)}, ${roomsCount(template.rooms)}`;

const areaOf = (project: Project) =>
  roomShapes(activePlan(project)).reduce((sum, shape) => sum + shape.area, 0);

export function TemplateGallery({ open, onClose, onPick }: GalleryProps) {
  const [house, setHouse] = useState<HouseFilter>("any");
  const [rooms, setRooms] = useState<RoomsFilter>("any");
  const previews = useMemo(
    () =>
      open
        ? {
            starter: createStarterProject(names()),
            templates: apartmentTemplates.map((template) => ({
              template,
              project: createFromTemplate(template, names()),
            })),
          }
        : null,
    [open],
  );
  const visible =
    previews?.templates.filter(
      ({ template }) =>
        (house === "any" || template.house === house) &&
        (rooms === "any" || template.rooms === Number(rooms)),
    ) ?? [];

  return (
    <Dialog
      open={open}
      wide
      title={t("gallery.title")}
      closeLabel={t("editor.close")}
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl<HouseFilter>
            label={t("gallery.house")}
            size="sm"
            value={house}
            options={houses.map((value) => ({
              value,
              label: value === "any" ? t("gallery.any") : t(`house.${value}`),
            }))}
            onChange={setHouse}
          />
          <SegmentedControl<RoomsFilter>
            label={t("gallery.rooms")}
            size="sm"
            value={rooms}
            options={roomFilters.map((value) => ({
              value,
              label: value === "any" ? t("gallery.any") : value,
            }))}
            onChange={setRooms}
          />
        </div>
        {previews && (
          <div className="grid max-h-[60vh] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 md:grid-cols-4">
            {house === "any" && rooms === "any" && (
              <TemplateCard
                project={previews.starter}
                title={t("gallery.box")}
                details={t("gallery.boxNote")}
                onPick={() => onPick(createStarterProject(names()))}
              />
            )}
            {visible.map(({ template, project }) => (
              <TemplateCard
                key={template.id}
                project={project}
                title={titleOf(template)}
                details={formatArea(areaOf(project))}
                onPick={() =>
                  onPick(createFromTemplate(template, names(titleOf(template))))
                }
              />
            ))}
          </div>
        )}
        {previews && visible.length === 0 && (
          <p className="text-control">{t("gallery.empty")}</p>
        )}
        <p className="text-xs text-ink-subtle">{t("gallery.note")}</p>
      </div>
    </Dialog>
  );
}
