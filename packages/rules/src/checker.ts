import type { ChangeSet, Project } from "@kvadratura/model";
import { runRules } from "./engine";
import { rules } from "./registry";
import type { Finding } from "./types";

export type RulesRequest = {
  requestId: number;
  project: Project;
  change: ChangeSet;
};

export type RulesResponse = {
  requestId: number;
  findings: Finding[];
};

export const createRulesChecker = () => {
  let findings: Finding[] = [];
  return ({ requestId, project, change }: RulesRequest): RulesResponse => {
    findings = runRules(rules, project, change, findings);
    return { requestId, findings };
  };
};
