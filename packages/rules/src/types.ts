import type { RuleSource } from "@kvadratura/catalog";
import type {
  ChangeSet,
  Command,
  EntityKind,
  Point2,
  Project,
} from "@kvadratura/model";

export type RuleLevel = "error" | "warning" | "hint";

export type FindingParams = Record<string, string | number>;

export type Finding = {
  key: string;
  ruleId: string;
  level: RuleLevel;
  entityIds: string[];
  at: Point2;
  params: FindingParams;
};

export type QuickFix = {
  labelKey: string;
  command: Command;
};

export type RuleScope = {
  entities: EntityKind[];
  settings: boolean;
};

export type Rule = {
  id: string;
  level: RuleLevel;
  scope: RuleScope;
  source: RuleSource;
  appliesTo?: (project: Project) => boolean;
  check: (project: Project, change: ChangeSet) => Finding[];
  fixes?: (finding: Finding, project: Project) => QuickFix[];
};

export const findingKey = (
  ruleId: string,
  entityIds: string[],
  params: FindingParams,
) => `${ruleId}|${[...entityIds].sort().join(",")}|${JSON.stringify(params)}`;

export const createFinding = (
  rule: Pick<Rule, "id" | "level">,
  entityIds: string[],
  at: Point2,
  params: FindingParams = {},
): Finding => ({
  key: findingKey(rule.id, entityIds, params),
  ruleId: rule.id,
  level: rule.level,
  entityIds,
  at,
  params,
});
