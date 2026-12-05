import { activePlan, FULL_CHANGE } from "@kvadratura/model";
import { rules, runRules } from "@kvadratura/rules";
import { describe, expect, it } from "vitest";
import { createDemoProject } from "./demo-project";

const demo = () =>
  createDemoProject({ projectName: "Демо", variantName: "Варіант 1" });

describe("demo project", () => {
  it("is furnished and lit", () => {
    const plan = activePlan(demo());
    expect(Object.keys(plan.items).length).toBeGreaterThanOrEqual(18);
    expect(Object.keys(plan.lights).length).toBeGreaterThanOrEqual(4);
  });

  it("breaks no rule", () => {
    const findings = runRules(rules, demo(), FULL_CHANGE, []);
    expect(
      findings
        .filter((finding) => finding.level !== "hint")
        .map((finding) => finding.ruleId),
    ).toEqual([]);
  });
});
