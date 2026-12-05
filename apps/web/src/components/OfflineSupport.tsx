"use client";

import { useEffect } from "react";

const loadedUrls = () => [
  window.location.href,
  ...performance
    .getEntriesByType("resource")
    .map((entry) => entry.name)
    .filter((url) => new URL(url).origin === window.location.origin),
];

export function OfflineSupport() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    void navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then((registration) =>
        registration.active?.postMessage({
          type: "cache-urls",
          urls: loadedUrls(),
        }),
      )
      .catch(() => undefined);
  }, []);

  return null;
}
