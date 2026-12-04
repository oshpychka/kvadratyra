import { createBoxProject } from "@kvadratura/catalog";
import { uk } from "@kvadratura/i18n";
import {
  activePlan,
  diffProjects,
  FULL_CHANGE,
  moveNode,
  muteRule,
  renameProject,
  type Project,
} from "@kvadratura/model";
import { describe, expect, it } from "vitest";
import { createRulesChecker } from "./checker";
import {
  countByLevel,
  findBlockingErrors,
  runRules,
  splitByVisibility,
} from "./engine";
import { rules } from "./registry";
import { createFinding, type Rule } from "./types";

const box = () =>
  createBoxProject({ projectName: "Коробка", variantName: "Варіант 1" });

const squeezeFirstWall = (project: Project) => {
  const plan = activePlan(project);
  const wall = Object.values(plan.walls)[0]!;
  const start = plan.nodes[wall.startNodeId]!;
  return moveNode(wall.endNodeId, { x: start.x + 10, y: start.y }).run(project);
};

const warningRule: Rule = {
  id: "test.warning",
  level: "warning",
  scope: { entities: ["walls"], settings: false },
  source: { kind: "proposal", reference: "test" },
  check: () => [
    createFinding({ id: "test.warning", level: "warning" }, ["w"], {
      x: 0,
      y: 0,
    }),
  ],
};

describe("rules engine", () => {
  it("has a message for every rule", () => {
    for (const rule of rules) expect(uk).toHaveProperty([`rules.${rule.id}`]);
  });

  it("blocks a change that breaks an error rule", () => {
    const project = box();
    const squeezed = squeezeFirstWall(project);
    expect(
      findBlockingErrors(rules, squeezed, diffProjects(project, squeezed)),
    ).toHaveLength(1);
    expect(findBlockingErrors(rules, project, FULL_CHANGE)).toEqual([]);
  });

  it("reruns only rules touched by the change", () => {
    const project = squeezeFirstWall(box());
    const previous = runRules(rules, project, FULL_CHANGE, []);
    expect(previous).toHaveLength(1);
    const renamed = renameProject("Інша назва").run(project);
    const next = runRules(
      rules,
      renamed,
      diffProjects(project, renamed),
      previous,
    );
    expect(next).toEqual(previous);
  });

  it("keeps errors visible and hides muted warnings", () => {
    const project = muteRule("test.warning").run(squeezeFirstWall(box()));
    const findings = runRules(
      [...rules, warningRule],
      project,
      FULL_CHANGE,
      [],
    );
    const { visible, hidden } = splitByVisibility(findings, project.dismissals);
    expect(countByLevel(visible)).toEqual({ error: 1, warning: 0, hint: 0 });
    expect(hidden.map((finding) => finding.ruleId)).toEqual(["test.warning"]);
  });

  it("answers worker requests with the current findings", () => {
    const check = createRulesChecker();
    const project = box();
    expect(check({ requestId: 1, project, change: FULL_CHANGE })).toEqual({
      requestId: 1,
      findings: [],
    });
    const squeezed = squeezeFirstWall(project);
    const response = check({
      requestId: 2,
      project: squeezed,
      change: diffProjects(project, squeezed),
    });
    expect(response.findings).toHaveLength(1);
  });
});
