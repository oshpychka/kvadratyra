import { t } from "@kvadratura/i18n";
import { IconButton, Island } from "@kvadratura/ui";
import type { Project } from "@kvadratura/model";
import { FilePlus2 } from "lucide-react";
import { useState } from "react";
import type { SaveStatus } from "../hooks/useAutosave";
import { useReplaceProject } from "../hooks/useReplaceProject";
import { BrandMark } from "./BrandMark";
import { ProjectFileActions } from "./ProjectFileActions";
import { TemplateGallery } from "./gallery/TemplateGallery";
import { SaveIndicator } from "./SaveIndicator";

type ProjectIslandProps = {
  project: Project;
  status: SaveStatus;
  online: boolean;
};

export function ProjectIsland({ project, status, online }: ProjectIslandProps) {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const replace = useReplaceProject();

  return (
    <Island className="flex h-11 items-center gap-2 pr-1.5 pl-2.5">
      <BrandMark label={t("app.name")} />
      <span aria-hidden="true" className="h-5 w-px bg-line" />
      <h1 className="max-w-56 truncate text-control font-semibold">
        {project.name}
      </h1>
      <SaveIndicator status={status} online={online} />
      <IconButton
        size="sm"
        label={t("gallery.open")}
        icon={<FilePlus2 aria-hidden="true" className="size-4" />}
        onClick={() => setGalleryOpen(true)}
      />
      <ProjectFileActions project={project} />
      <TemplateGallery
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        onPick={(project) => {
          setGalleryOpen(false);
          void replace(project);
        }}
      />
    </Island>
  );
}
