const WIDE_SCREEN = "(min-width: 1024px)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const MIN_CORES = 4;

export const canAnimateHero = () =>
  window.matchMedia(WIDE_SCREEN).matches &&
  !window.matchMedia(REDUCED_MOTION).matches &&
  (navigator.hardwareConcurrency ?? MIN_CORES) >= MIN_CORES;

export const watchMotionPreferences = (onChange: () => void) => {
  const queries = [WIDE_SCREEN, REDUCED_MOTION].map((query) =>
    window.matchMedia(query),
  );
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () =>
    queries.forEach((query) => query.removeEventListener("change", onChange));
};
