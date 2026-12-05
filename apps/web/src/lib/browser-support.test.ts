import { describe, expect, it } from "vitest";
import { supportFor, type BrowserFeatures } from "./browser-support";

const modern: BrowserFeatures = {
  webgl2: true,
  indexedDb: true,
  broadcastChannel: true,
  resizeObserver: true,
  structuredClone: true,
};

describe("supportFor", () => {
  it("accepts a modern browser", () => {
    expect(supportFor(modern)).toBe("supported");
  });

  it("asks to update a browser that lacks platform features", () => {
    expect(supportFor({ ...modern, structuredClone: false })).toBe("outdated");
    expect(supportFor({ ...modern, webgl2: false, indexedDb: false })).toBe(
      "outdated",
    );
  });

  it("explains a missing 3d when only webgl is off", () => {
    expect(supportFor({ ...modern, webgl2: false })).toBe("noWebgl");
  });
});
