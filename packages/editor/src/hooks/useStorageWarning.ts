import { useEffect, useState } from "react";
import { estimateStorage, isNearlyFull } from "../storage/storage-space";
import type { SaveStatus } from "./useAutosave";

export type StorageWarning = "nearlyFull" | "saveFailed" | null;

export const useStorageWarning = (status: SaveStatus) => {
  const [nearlyFull, setNearlyFull] = useState(false);
  const [dismissed, setDismissed] = useState<StorageWarning>(null);
  const savedAt = status.kind === "saved" ? status.at : null;

  useEffect(() => {
    let active = true;
    void estimateStorage().then((estimate) => {
      if (active) setNearlyFull(estimate ? isNearlyFull(estimate) : false);
    });
    return () => {
      active = false;
    };
  }, [savedAt]);

  const warning: StorageWarning =
    status.kind === "failed" ? "saveFailed" : nearlyFull ? "nearlyFull" : null;

  return {
    warning: warning === dismissed ? null : warning,
    dismiss: () => setDismissed(warning),
  };
};
