export type BrowserSupport = "supported" | "outdated" | "noWebgl";

export type BrowserFeatures = {
  webgl2: boolean;
  indexedDb: boolean;
  broadcastChannel: boolean;
  resizeObserver: boolean;
  structuredClone: boolean;
};

export const supportFor = (features: BrowserFeatures): BrowserSupport => {
  const { webgl2, ...platform } = features;
  if (Object.values(platform).some((present) => !present)) return "outdated";
  return webgl2 ? "supported" : "noWebgl";
};

const hasWebgl2 = () => {
  try {
    return document.createElement("canvas").getContext("webgl2") !== null;
  } catch {
    return false;
  }
};

let detected: BrowserSupport | null = null;

export const detectBrowserSupport = (): BrowserSupport => {
  detected ??= supportFor({
    webgl2: hasWebgl2(),
    indexedDb: "indexedDB" in window,
    broadcastChannel: "BroadcastChannel" in window,
    resizeObserver: "ResizeObserver" in window,
    structuredClone: "structuredClone" in window,
  });
  return detected;
};
