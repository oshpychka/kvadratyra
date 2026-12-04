import type { Project } from "../schema/project";

export type Command = {
  name: string;
  run: (project: Project) => Project;
};
