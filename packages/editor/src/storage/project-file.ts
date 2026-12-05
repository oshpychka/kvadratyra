import type { Project } from "@kvadratura/model";
import { download } from "./download";

const FILE_EXTENSION = ".kvadratura.json";

const safeName = (name: string) =>
  name.replace(/[\\/:*?"<>|]+/g, " ").trim() || "project";

export const projectFileName = (name: string) =>
  `${safeName(name)}${FILE_EXTENSION}`;

export const exportProject = (project: Project) =>
  download(
    new Blob([JSON.stringify(project)], { type: "application/json" }),
    projectFileName(project.name),
  );
