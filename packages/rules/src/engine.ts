import {
  FULL_CHANGE,
  type ChangeSet,
  type Dismissals,
  type Project,
} from "@kvadratura/model";
import type { Finding, Rule } from "./types";

export const isInScope = (rule: Rule, change: ChangeSet) =>
  change.all ||
  (rule.scope.settings && change.settings) ||
  rule.scope.entities.some((kind) => change.entities[kind] !== undefined);

const runRule = (rule: Rule, project: Project, change: ChangeSet) =>
  rule.appliesTo && !rule.appliesTo(project) ? [] : rule.check(project, change);

export const runRules = (
  rules: readonly Rule[],
  project: Project,
  change: ChangeSet,
  previous: readonly Finding[],
): Finding[] => {
  const affected = rules.filter((rule) => isInScope(rule, change));
  const affectedIds = new Set(affected.map((rule) => rule.id));
  const kept = change.all
    ? []
    : previous.filter((finding) => !affectedIds.has(finding.ruleId));
  return [
    ...kept,
    ...affected.flatMap((rule) => runRule(rule, project, FULL_CHANGE)),
  ];
};

export const findBlockingErrors = (
  rules: readonly Rule[],
  project: Project,
  change: ChangeSet,
): Finding[] =>
  rules
    .filter((rule) => rule.level === "error" && isInScope(rule, change))
    .flatMap((rule) => runRule(rule, project, change));

export const splitByVisibility = (
  findings: readonly Finding[],
  dismissals: Dismissals,
) => {
  const visible: Finding[] = [];
  const hidden: Finding[] = [];
  for (const finding of findings) {
    const isHidden =
      finding.level !== "error" &&
      (dismissals.rules.includes(finding.ruleId) ||
        dismissals.findings.includes(finding.key));
    (isHidden ? hidden : visible).push(finding);
  }
  return { visible, hidden };
};

export const countByLevel = (findings: readonly Finding[]) => ({
  error: findings.filter((finding) => finding.level === "error").length,
  warning: findings.filter((finding) => finding.level === "warning").length,
  hint: findings.filter((finding) => finding.level === "hint").length,
});
