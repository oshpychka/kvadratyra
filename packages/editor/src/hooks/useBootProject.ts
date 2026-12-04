import { createBoxProject } from "@kvadratura/catalog";
import { t } from "@kvadratura/i18n";
import { useEffect } from "react";
import { loadLastProject } from "../storage/project-db";
import { useProjectStore } from "../store/project-store";

const createStarterProject = () =>
  createBoxProject({
    projectName: t("project.defaultName"),
    variantName: t("project.defaultVariant"),
  });

export const useBootProject = () => {
  const load = useProjectStore((state) => state.load);

  useEffect(() => {
    let active = true;
    loadLastProject()
      .catch(() => null)
      .then((project) => {
        if (active) load(project ?? createStarterProject());
      });
    return () => {
      active = false;
    };
  }, [load]);
};
