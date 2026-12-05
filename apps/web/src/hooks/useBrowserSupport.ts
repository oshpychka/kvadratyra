import { useSyncExternalStore } from "react";
import { detectBrowserSupport } from "@/lib/browser-support";

const subscribe = () => () => undefined;

export const useBrowserSupport = () =>
  useSyncExternalStore(subscribe, detectBrowserSupport, () => null);
