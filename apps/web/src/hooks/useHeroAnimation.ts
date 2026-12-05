import { useEffect, useState, useSyncExternalStore } from "react";
import { canAnimateHero, watchMotionPreferences } from "@/lib/motion";
import { useBrowserSupport } from "./useBrowserSupport";

const SETTLE_DELAY = 600;

const afterPageLoad = (callback: () => void) => {
  let timer = 0;
  const start = () => {
    timer = window.setTimeout(callback, SETTLE_DELAY);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  return () => {
    window.removeEventListener("load", start);
    window.clearTimeout(timer);
  };
};

export const useHeroAnimation = () => {
  const support = useBrowserSupport();
  const allowed = useSyncExternalStore(
    watchMotionPreferences,
    canAnimateHero,
    () => false,
  );
  const [pageLoaded, setPageLoaded] = useState(false);

  useEffect(() => afterPageLoad(() => setPageLoaded(true)), []);

  return support === "supported" && allowed && pageLoaded;
};
