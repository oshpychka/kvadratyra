import { updateActivePlan } from "../plan";
import type { Project, Settings } from "../schema/project";
import type { Command } from "./command";

export const renameProject = (name: string): Command => ({
  name: "renameProject",
  run: (project) => (project.name === name ? project : { ...project, name }),
});

export const updateSettings = (patch: Partial<Settings>): Command => ({
  name: "updateSettings",
  run: (project: Project) => {
    const changed = (Object.keys(patch) as (keyof Settings)[]).some(
      (key) => patch[key] !== project.settings[key],
    );
    return changed
      ? { ...project, settings: { ...project.settings, ...patch } }
      : project;
  },
});

export const dismissFinding = (findingKey: string): Command => ({
  name: "dismissFinding",
  run: (project) =>
    project.dismissals.findings.includes(findingKey)
      ? project
      : {
          ...project,
          dismissals: {
            ...project.dismissals,
            findings: [...project.dismissals.findings, findingKey],
          },
        },
});

export const restoreFinding = (findingKey: string): Command => ({
  name: "restoreFinding",
  run: (project) =>
    project.dismissals.findings.includes(findingKey)
      ? {
          ...project,
          dismissals: {
            ...project.dismissals,
            findings: project.dismissals.findings.filter(
              (key) => key !== findingKey,
            ),
          },
        }
      : project,
});

export const muteRule = (ruleId: string): Command => ({
  name: "muteRule",
  run: (project) =>
    project.dismissals.rules.includes(ruleId)
      ? project
      : {
          ...project,
          dismissals: {
            ...project.dismissals,
            rules: [...project.dismissals.rules, ruleId],
          },
        },
});

export const unmuteRule = (ruleId: string): Command => ({
  name: "unmuteRule",
  run: (project) =>
    project.dismissals.rules.includes(ruleId)
      ? {
          ...project,
          dismissals: {
            ...project.dismissals,
            rules: project.dismissals.rules.filter((id) => id !== ruleId),
          },
        }
      : project,
});

export const setCeilingHeight = (height: number): Command => ({
  name: "setCeilingHeight",
  run: (project) => {
    const previous = project.settings.ceilingHeight;
    if (previous === height) return project;
    const withSettings = {
      ...project,
      settings: { ...project.settings, ceilingHeight: height },
    };
    return updateActivePlan(withSettings, (plan) => {
      const inheriting = Object.values(plan.walls).filter(
        (wall) => wall.height === previous,
      );
      if (inheriting.length === 0) return plan;
      const walls = { ...plan.walls };
      for (const wall of inheriting) walls[wall.id] = { ...wall, height };
      return { ...plan, walls };
    });
  },
});
